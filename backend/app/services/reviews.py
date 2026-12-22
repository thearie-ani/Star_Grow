"""Memory-bounded review aggregation. Review text and author IDs are never returned."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats
import statsmodels.api as sm
from statsmodels.tsa.seasonal import seasonal_decompose


def _mean_ci(values):
    x = np.asarray(values, dtype=float)
    if len(x) < 2:
        return {"n": len(x), "mean": float(x.mean()) if len(x) else None, "ci95": None}
    mean = float(x.mean())
    half = float(stats.t.ppf(.975, len(x) - 1) * stats.sem(x))
    return {"n": int(len(x)), "mean": mean, "sd": float(x.std(ddof=1)), "ci95": [mean - half, mean + half]}


@lru_cache(maxsize=2)
def summarize_review_files(paths: tuple[str, ...], products_path: str):
    """Aggregate source review chunks using selected columns and 100k row chunks."""
    products = pd.read_csv(products_path, usecols=["product_id", "primary_category"], low_memory=False)
    categories = products.dropna(subset=["product_id"]).drop_duplicates("product_id").set_index("product_id").primary_category.to_dict()
    month_n, month_rating_sum, month_rating_n = {}, {}, {}
    review_rating_counts = {str(i): 0 for i in range(1, 6)}
    valid_ratings = 0
    rec_yes = rec_no = rec_missing = 0
    rows = duplicate_ids = 0
    category_n, category_rec = {}, {}
    product_sum, product_n = {}, {}
    parse_dates = invalid_dates = 0
    for filename in paths:
        file_seen_ids = set()
        header = pd.read_csv(filename, nrows=0).columns.tolist()
        wanted = [c for c in ["Unnamed: 0", "rating", "is_recommended", "submission_time", "product_id"] if c in header]
        for chunk in pd.read_csv(filename, usecols=wanted, chunksize=100_000, low_memory=False):
            rows += len(chunk)
            if "Unnamed: 0" in chunk:
                ids = chunk["Unnamed: 0"].astype(str)
                duplicate_ids += int(ids.isin(file_seen_ids).sum())
                file_seen_ids.update(ids.tolist())
            rating = pd.to_numeric(chunk.get("rating"), errors="coerce")
            valid = rating.between(1, 5)
            valid_ratings += int(valid.sum())
            for star in range(1, 6):
                review_rating_counts[str(star)] += int((rating == star).sum())
            recommended = pd.to_numeric(chunk.get("is_recommended"), errors="coerce")
            rec_yes += int((recommended == 1).sum())
            rec_no += int((recommended == 0).sum())
            rec_missing += int(recommended.isna().sum())
            dates = pd.to_datetime(chunk.get("submission_time"), errors="coerce", utc=True)
            invalid_dates += int(dates.isna().sum())
            parse_dates += int(dates.notna().sum())
            months = dates.dt.strftime("%Y-%m")
            for month, count in months.dropna().value_counts().items():
                month_n[month] = month_n.get(month, 0) + int(count)
            date_rating = pd.DataFrame({"month": months, "rating": rating}).dropna(subset=["month"])
            rating_by_month = date_rating.groupby("month").rating.agg(["sum", "count"])
            for month, row in rating_by_month.iterrows():
                month_rating_sum[month] = month_rating_sum.get(month, 0.0) + float(row["sum"])
                month_rating_n[month] = month_rating_n.get(month, 0) + int(row["count"])
            category = chunk.product_id.map(categories) if "product_id" in chunk else pd.Series(index=chunk.index, dtype=str)
            frame = pd.DataFrame({"category": category, "rec": recommended}).dropna(subset=["category", "rec"])
            for name, rows_cat in frame.groupby("category"):
                category_n[name] = category_n.get(name, 0) + int(len(rows_cat))
                category_rec[name] = category_rec.get(name, 0) + int((rows_cat.rec == 1).sum())
            if "product_id" in chunk:
                product_frame = pd.DataFrame({"product_id": chunk.product_id, "rating": rating}).dropna(subset=["product_id", "rating"])
                grouped = product_frame.groupby("product_id").rating.agg(["sum", "count"])
                for product_id, values in grouped.iterrows():
                    product_sum[product_id] = product_sum.get(product_id, 0.0) + float(values["sum"])
                    product_n[product_id] = product_n.get(product_id, 0) + int(values["count"])
    month_rows = [{"month": month, "reviews": month_n[month], "mean_rating": (month_rating_sum.get(month, 0) / month_rating_n[month] if month_rating_n.get(month) else None), "rated_n": month_rating_n.get(month, 0)} for month in sorted(month_n)]
    monthly_counts = pd.Series({row["month"]: row["reviews"] for row in month_rows}, dtype=float).sort_index()
    trend = None
    decomposition = {"available": False, "reason": "At least 24 consecutive observed months are needed for two seasonal cycles."}
    if len(monthly_counts):
        full_index = pd.period_range(monthly_counts.index.min(), monthly_counts.index.max(), freq="M").astype(str)
        monthly_counts = monthly_counts.reindex(full_index, fill_value=0)
    if len(monthly_counts) >= 2:
        x = sm.add_constant(np.arange(len(monthly_counts), dtype=float))
        if len(monthly_counts) >= 4:
            maxlags = min(12, max(1, len(monthly_counts) // 4))
            fit = sm.OLS(monthly_counts.to_numpy(), x).fit(cov_type="HAC", cov_kwds={"maxlags": maxlags})
            trend = {"months": int(len(monthly_counts)), "slope_reviews_per_month": float(fit.params[1]), "ci95": [float(v) for v in fit.conf_int()[1]], "p": float(fit.pvalues[1]), "inference": "OLS linear trend with Newey-West HAC standard errors", "hac_maxlags": maxlags}
        else:
            fit = sm.OLS(monthly_counts.to_numpy(), x).fit()
            trend = {"months": int(len(monthly_counts)), "slope_reviews_per_month": float(fit.params[1]), "ci95": [float(v) for v in fit.conf_int()[1]], "p": float(fit.pvalues[1]), "inference": "OLS trend; fewer than four months, autocorrelation adjustment not available"}
    forecast = {"available": False, "reason": "At least 18 consecutive months are needed for a 12-month training window and six-month holdout."}
    if len(monthly_counts) >= 18:
        holdout = min(6, len(monthly_counts) - 12)
        values = monthly_counts.to_numpy(dtype=float)
        predictions = np.array([values[i-3:i].mean() for i in range(len(values)-holdout, len(values))])
        actual = values[-holdout:]
        forecast = {"available": True, "method": "three-month moving-average baseline", "holdout_months": int(holdout), "holdout_start": str(monthly_counts.index[-holdout]), "holdout_end": str(monthly_counts.index[-1]), "mae_reviews": float(np.mean(np.abs(actual - predictions))), "next_month": str(pd.Period(monthly_counts.index[-1], freq="M") + 1), "next_month_reviews": float(values[-3:].mean()), "note": "Short-horizon activity estimate from review submissions; not a demand or product-use forecast."}
    if len(monthly_counts) >= 24:
        try:
            result = seasonal_decompose(monthly_counts, model="additive", period=12, extrapolate_trend="period")
            start_month = pd.Period(monthly_counts.index[0], freq="M").month
            seasonal = [{"month_number": ((start_month - 1 + i) % 12) + 1, "value": float(v)} for i, v in enumerate(result.seasonal.iloc[:12])]
            seasonal.sort(key=lambda item: item["month_number"])
            decomposition = {"available": True, "period_months": 12, "observed_months": int(len(monthly_counts)), "trend": [{"month": str(k), "value": float(v)} for k, v in result.trend.items()], "seasonal": seasonal, "reason": None}
        except (ValueError, ZeroDivisionError) as exc:
            decomposition = {"available": False, "reason": f"Decomposition failed on the observed monthly series: {exc}"}
    product_category_means = {}
    for product_id, total in product_sum.items():
        cat = categories.get(product_id)
        if cat:
            product_category_means.setdefault(cat, []).append(total / product_n[product_id])
    product_level_categories = [{"category": name, **_mean_ci(values)} for name, values in sorted(product_category_means.items(), key=lambda item: -len(item[1]))[:8]]
    top_category_recommendation = [{"category": name, "n": category_n[name], "recommended_n": category_rec[name], "rate": category_rec[name] / category_n[name]} for name in sorted(category_n, key=category_n.get, reverse=True)[:8]]
    return {"available": bool(paths), "files": [Path(p).name for p in paths], "review_rows_read": rows, "duplicate_file_row_indices": duplicate_ids, "duplicate_handling": "No rows were dropped. The blank-header index restarts in each provided file chunk, so it is checked only within each chunk. Exact duplicate review-content checks are not performed; repeated reviews for a product are valid review-level observations.", "rating_n": valid_ratings, "rating_counts": review_rating_counts, "recommendation": {"yes": rec_yes, "no": rec_no, "missing": rec_missing, "rate_among_recorded": rec_yes / (rec_yes + rec_no) if rec_yes + rec_no else None}, "date": {"valid_n": parse_dates, "invalid_n": invalid_dates}, "monthly": month_rows, "monthly_trend": trend, "seasonal_decomposition": decomposition, "forecast": forecast, "review_level_recommendation_by_category": top_category_recommendation, "product_level_mean_rating_by_category": product_level_categories, "unit_note": "Review observations repeat product IDs. Review-level summaries are descriptive; product-level category means give each product one row. Review text and author IDs are never returned."}
