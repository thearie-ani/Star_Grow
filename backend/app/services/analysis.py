"""Statistical results computed from the supplied product-level tables."""
from __future__ import annotations

import math

import numpy as np
import pandas as pd
from scipy import stats
import statsmodels.api as sm
from statsmodels.stats.diagnostic import het_breuschpagan
from statsmodels.stats.proportion import proportion_confint
from statsmodels.stats.multitest import multipletests


def _clean_numeric(values):
    return pd.to_numeric(values, errors="coerce").dropna().astype(float)


def _welch(a: pd.Series, b: pd.Series):
    a, b = _clean_numeric(a), _clean_numeric(b)
    if len(a) < 2 or len(b) < 2:
        return {"available": False, "reason": "Each group needs at least two recorded values."}
    result = stats.ttest_ind(a, b, equal_var=False)
    va, vb = a.var(ddof=1), b.var(ddof=1)
    se2 = va / len(a) + vb / len(b)
    df = se2**2 / ((va / len(a))**2 / (len(a) - 1) + (vb / len(b))**2 / (len(b) - 1))
    diff, se = float(a.mean() - b.mean()), math.sqrt(se2)
    critical = float(stats.t.ppf(.975, df))
    pooled = math.sqrt(((len(a) - 1) * va + (len(b) - 1) * vb) / (len(a) + len(b) - 2))
    return {"available": True, "n_a": len(a), "n_b": len(b), "mean_a": float(a.mean()), "mean_b": float(b.mean()), "difference_a_minus_b": diff, "t": float(result.statistic), "df": float(df), "p": float(result.pvalue), "ci95": [diff - critical * se, diff + critical * se], "cohen_d": (diff / pooled if pooled else None), "method": "Welch two-sample t-test; two-sided"}


def _anova(groups: list[tuple[str, pd.Series]]):
    clean = [(name, _clean_numeric(values)) for name, values in groups]
    clean = [(name, x) for name, x in clean if len(x) >= 2]
    if len(clean) < 2:
        return {"available": False, "reason": "At least two categories with two or more values are needed."}
    values = [x.to_numpy() for _, x in clean]
    f, p = stats.f_oneway(*values)
    all_values = np.concatenate(values)
    grand = all_values.mean()
    ss_between = sum(len(x) * (x.mean() - grand) ** 2 for x in values)
    ss_total = sum((all_values - grand) ** 2)
    levene = stats.levene(*values, center="median")
    kruskal = stats.kruskal(*values)
    raw_pairs = []
    pair_p = []
    for i, (name_a, a) in enumerate(clean):
        for name_b, b in clean[i + 1:]:
            result = _welch(a, b)
            if result.get("available"):
                raw_pairs.append({"group_a": name_a, "group_b": name_b, "mean_difference": result["difference_a_minus_b"], "ci95": result["ci95"]})
                pair_p.append(result["p"])
    adjusted = multipletests(pair_p, method="holm") if pair_p else None
    pairs = [{**pair, "p_adjusted": float(adjusted[1][i]), "reject": bool(adjusted[0][i])} for i, pair in enumerate(raw_pairs)] if adjusted else []
    residuals = np.concatenate([x.to_numpy() - x.mean() for _, x in clean])
    normality_sample = residuals if len(residuals) <= 5000 else residuals[np.linspace(0, len(residuals)-1, 5000, dtype=int)]
    shapiro = stats.shapiro(normality_sample)
    weights = np.array([len(x) / x.var(ddof=1) if x.var(ddof=1) > 0 else 0 for _, x in clean])
    weighted_mean = float(np.sum(weights * np.array([x.mean() for _, x in clean])) / weights.sum()) if weights.sum() else float(grand)
    correction_a = float(np.sum((1 - weights / weights.sum()) ** 2 / np.array([len(x) - 1 for _, x in clean]))) if weights.sum() else 0.0
    welch_f = float((np.sum(weights * (np.array([x.mean() for _, x in clean]) - weighted_mean) ** 2) / (len(clean) - 1)) / (1 + 2 * (len(clean) - 2) / (len(clean) ** 2 - 1) * correction_a)) if correction_a else float("nan")
    welch_df2 = float((len(clean) ** 2 - 1) / (3 * correction_a)) if correction_a else None
    welch_p = float(stats.f.sf(welch_f, len(clean) - 1, welch_df2)) if welch_df2 else None
    return {"available": True, "groups": [{"category": name, "n": len(x), "mean": float(x.mean()), "sd": float(x.std(ddof=1))} for name, x in clean], "k": len(clean), "n": len(all_values), "f": float(f), "df_between": len(clean) - 1, "df_within": len(all_values) - len(clean), "p": float(p), "eta_squared": float(ss_between / ss_total) if ss_total else 0.0, "levene_statistic": float(levene.statistic), "levene_p": float(levene.pvalue), "residual_shapiro_w": float(shapiro.statistic), "residual_shapiro_p": float(shapiro.pvalue), "residual_shapiro_n": int(len(normality_sample)), "welch_f": welch_f, "welch_df_between": len(clean)-1, "welch_df_within": welch_df2, "welch_p": welch_p, "kruskal_h": float(kruskal.statistic), "kruskal_p": float(kruskal.pvalue), "pairwise_welch_holm": pairs, "method": "One-way ANOVA with median-centered Levene and residual Shapiro checks; Welch ANOVA and Holm-adjusted pairwise Welch tests when variances differ"}


def _chi_square(table: pd.DataFrame):
    table = table.loc[table.sum(axis=1) > 0, table.sum(axis=0) > 0]
    if table.shape[0] < 2 or table.shape[1] < 2:
        return {"available": False, "reason": "At least two observed rows and columns are needed."}
    chi2, p, dof, expected = stats.chi2_contingency(table, correction=False)
    n = int(table.to_numpy().sum())
    v = math.sqrt(chi2 / (n * min(table.shape[0] - 1, table.shape[1] - 1))) if n else None
    return {"available": True, "n": n, "rows": int(table.shape[0]), "columns": int(table.shape[1]), "chi2": float(chi2), "df": int(dof), "p": float(p), "cramers_v": v, "minimum_expected": float(expected.min()), "expected_all_at_least_5": bool((expected >= 5).all()), "table": [{"category": str(idx), **{str(col): int(table.loc[idx, col]) for col in table.columns}} for idx in table.index]}


def analyze_products(products: pd.DataFrame, cosmetics: pd.DataFrame):
    """Analyze the project's questions on Sephora skincare catalogue records."""
    p = products.copy()
    p["rating"] = pd.to_numeric(p.get("rating"), errors="coerce")
    p["price_usd"] = pd.to_numeric(p.get("price_usd"), errors="coerce")
    primary = p.get("primary_category", pd.Series(index=p.index, dtype=str)).fillna("").astype(str).str.casefold()
    skincare = p.loc[primary.eq("skincare")].copy()
    # The main-category field identifies the skincare subset; secondary_category
    # gives the skincare product groups used in the rating comparison.
    category = skincare.get("secondary_category", pd.Series(index=skincare.index, dtype=str)).fillna("Unknown")
    skincare["rating"] = pd.to_numeric(skincare.get("rating"), errors="coerce")
    skincare["price_usd"] = pd.to_numeric(skincare.get("price_usd"), errors="coerce")
    top_categories = category.value_counts().head(6).index.tolist()
    rated_top = skincare[category.isin(top_categories)].dropna(subset=["rating"])
    groups = [(name, rated_top.loc[category.loc[rated_top.index] == name, "rating"]) for name in top_categories]
    two_groups = top_categories[:2]
    a = skincare.loc[category == two_groups[0], "rating"] if two_groups else pd.Series(dtype=float)
    b = skincare.loc[category == two_groups[1], "rating"] if len(two_groups) > 1 else pd.Series(dtype=float)
    valid_rating = skincare["rating"].dropna()
    valid_price_rating = skincare[["price_usd", "rating"]].dropna()
    pearson = stats.pearsonr(valid_price_rating.price_usd, valid_price_rating.rating) if len(valid_price_rating) >= 3 else None
    spearman = stats.spearmanr(valid_price_rating.price_usd, valid_price_rating.rating) if len(valid_price_rating) >= 3 else None
    # Use log(1 + price) because the observed price range is strongly right-tailed.
    x = np.log1p(valid_price_rating.price_usd.to_numpy())
    y = valid_price_rating.rating.to_numpy()
    regression = sm.OLS(y, sm.add_constant(x)).fit(cov_type="HC3") if len(y) >= 3 else None
    r_value = float(pearson.statistic) if pearson else None
    fisher_ci = None
    if r_value is not None and len(valid_price_rating) > 3:
        z = np.arctanh(np.clip(r_value, -.999999, .999999)); half = 1.96 / math.sqrt(len(valid_price_rating) - 3)
        fisher_ci = [float(np.tanh(z - half)), float(np.tanh(z + half))]
    regression_resid = np.asarray(regression.resid) if regression is not None else np.array([])
    regression_bp = het_breuschpagan(regression_resid, regression.model.exog) if regression is not None else None
    rating_probability_n = int((valid_rating >= 4).sum())
    rating_probability = {"n": int(len(valid_rating)), "p_rating_at_least_4": float((valid_rating >= 4).mean()) if len(valid_rating) else None, "p_rating_at_least_4_count": rating_probability_n, "wilson_ci95": [float(v) for v in proportion_confint(rating_probability_n, len(valid_rating), method="wilson")] if len(valid_rating) else None}
    # Empirical bootstrap illustrates the sampling distribution of the mean, not population truth.
    rng = np.random.default_rng(20261221)
    sample = valid_rating.to_numpy()
    boot = rng.choice(sample, size=(2000, min(30, len(sample))), replace=True).mean(axis=1) if len(sample) else np.array([])
    clt = {"available": bool(len(boot)), "source_n": int(len(sample)), "sample_size": min(30, len(sample)), "replicates": int(len(boot)), "bootstrap_mean": float(boot.mean()) if len(boot) else None, "bootstrap_sd": float(boot.std(ddof=1)) if len(boot) > 1 else None, "theoretical_se": float(sample.std(ddof=1) / math.sqrt(min(30, len(sample)))) if len(sample) > 1 else None, "ci95": [float(v) for v in np.quantile(boot, [.025, .975])] if len(boot) else None, "seed": 20261221}
    # Product rating groups by category and star band for a categorical association check.
    chi_frame = skincare.loc[category.isin(top_categories), ["rating"]].copy()
    chi_frame["category"] = category.loc[chi_frame.index]
    # Combine adjacent lower bands so the six-subcategory expected cells are
    # large enough for the chi-square approximation; expose this definition.
    chi_frame["rating_band"] = pd.cut(chi_frame.rating, bins=[0, 4, 5.000001], labels=["1–4 stars", "5 stars"], include_lowest=True)
    chi = _chi_square(pd.crosstab(chi_frame.category, chi_frame.rating_band))
    cosmetic = cosmetics.copy()
    cosmetic["category_group"] = cosmetic.get("category_group", pd.Series(index=cosmetic.index, dtype=str)).fillna("Unknown")
    raw_vegan = cosmetic.get("is_vegan", pd.Series(index=cosmetic.index, dtype=object)).astype(str).str.casefold()
    cosmetic["vegan_recorded"] = raw_vegan.map({"true": "Yes", "false": "No"})
    claims = cosmetic.dropna(subset=["vegan_recorded"])
    claim_table = pd.crosstab(claims.category_group, claims.vegan_recorded)
    claim_chi = _chi_square(claim_table)
    # Ingredient-count comparison by the documented broad category field.
    ingredient_count = pd.to_numeric(cosmetic.get("ingredient_count", pd.Series(index=cosmetic.index, dtype=float)), errors="coerce")
    ing_groups = [(name, ingredient_count[cosmetic.category_group == name]) for name in cosmetic.category_group.value_counts().head(6).index]
    ing_anova = _anova(ing_groups)
    return {"scope": {"dataset": "Sephora product catalogue", "primary_category": "Skincare", "comparison_variable": "secondary_category", "unit": "product record", "records_in_scope": int(len(skincare)), "note": "Ratings are product-level catalogue averages, not individual review scores."}, "probability": {"rating": rating_probability}, "clt": clt, "hypothesis_test": {"question": f"Mean catalogue rating: {two_groups[0]} vs {two_groups[1]}" if len(two_groups) > 1 else "Mean rating comparison", "null": "The two category population means are equal.", "alternative": "The two category population means differ.", "result": _welch(a, b)}, "anova": {"rating_by_category": _anova(groups), "ingredient_count_by_global_category": ing_anova}, "categorical": {"rating_band_by_category": chi, "recorded_vegan_flag_by_category": claim_chi, "claim_note": "is_vegan is a recorded dataset flag; this test is not a verification of the claim."}, "price_rating": {"n": len(valid_price_rating), "pearson_r": r_value, "pearson_p": float(pearson.pvalue) if pearson else None, "pearson_ci95_fisher": fisher_ci, "spearman_rho": float(spearman.statistic) if spearman else None, "spearman_p": float(spearman.pvalue) if spearman else None, "regression": ({"predictor": "log(1 + price_usd)", "slope_per_log_usd": float(regression.params[1]), "intercept": float(regression.params[0]), "r_squared": float(regression.rsquared), "p": float(regression.pvalues[1]), "slope_ci95": [float(v) for v in regression.conf_int()[1]], "covariance": "HC3 heteroskedasticity-robust", "breusch_pagan_p": float(regression_bp[1]), "breusch_pagan_flag": bool(regression_bp[1] < .05)} if regression is not None else None)}, "interpretation_rules": ["Research-question ratings and price are analyzed on Sephora product records with primary_category = Skincare; category comparisons use secondary_category.", "Catalogue ratings are product-level averages, not individual review responses.", "P-values are conditional on the sampled catalogue and test assumptions; they do not establish practical importance or causation.", "The price regression uses log(1 + price_usd) and HC3 heteroskedasticity-robust standard errors because price is long-tailed and residual variance is checked.", "Chi-square tables with any expected count below five are flagged; use a justified alternative or combine categories before inferential interpretation."]}
