"""Small local API for the Glow & Grow research journal."""
from __future__ import annotations

import math
import re
from collections import Counter
from functools import lru_cache
from pathlib import Path

import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .services.analysis import analyze_products
from .services.reviews import summarize_review_files
from .schemas.responses import DatasetSummary, DatasetPreview, QualityReport

ROOT = Path(__file__).resolve().parents[2]
FRONTEND = ROOT / "frontend"


def source_file(*candidates: Path) -> Path:
    """Use an existing original or organized raw-data location."""
    return next((path for path in candidates if path.is_file()), candidates[0])


COSMETICS = source_file(
    ROOT / "global_cosmetics" / "cosmetics.csv",
    ROOT / "datasets" / "global_cosmetics" / "cosmetics.csv",
)
PRODUCTS = source_file(
    ROOT / "sephora" / "product_info.csv",
    ROOT / "datasets" / "raw" / "sephora" / "product_info.csv",
)


def review_files() -> list[Path]:
    """Find local review chunks in either supported data layout."""
    for folder in (ROOT / "sephora", ROOT / "datasets" / "raw" / "sephora"):
        paths = sorted(folder.glob("reviews_*.csv")) if folder.is_dir() else []
        if paths:
            return paths
    return []

app = FastAPI(title="Glow & Grow Research API", version="1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@lru_cache(maxsize=4)
def read_csv(path: Path) -> pd.DataFrame:
    return pd.read_csv(path, low_memory=False) if path.exists() else pd.DataFrame()


def num(series):
    return pd.to_numeric(series, errors="coerce")


def summary(series):
    x = num(series).dropna()
    if x.empty:
        return {"n": 0}
    return {"n": int(x.size), "mean": float(x.mean()), "median": float(x.median()), "sd": float(x.std()), "min": float(x.min()), "q1": float(x.quantile(.25)), "q3": float(x.quantile(.75)), "max": float(x.max())}


def pearson(x, y):
    d = pd.DataFrame({"x": num(x), "y": num(y)}).dropna()
    if len(d) < 3 or d.x.std() == 0 or d.y.std() == 0:
        return None, len(d)
    return float(d.x.corr(d.y)), len(d)


def ingredient_counts(frame):
    """Count conservative comma-delimited INCI tokens; exclude obvious label prose."""
    counts = Counter()
    valid_products = 0
    skip = re.compile(r"\b(ingredients?|how to use|made in|natural spray|vaporisateur|this article|authorized dealers?)\b", re.I)
    for raw in frame.get("ingredients_text", pd.Series(dtype=str)).dropna():
        text = str(raw).split("_x000D_")[0]
        if len(text.strip()) < 8:
            continue
        valid_products += 1
        product_tokens = set()
        for token in re.split(r"[,;]", text):
            token = re.sub(r"\([^)]*\)", "", token).strip(" .:/-\n\r\t")
            token = re.sub(r"\s+", " ", token)
            if 3 <= len(token) <= 50 and re.fullmatch(r"[A-Za-z][A-Za-z0-9 '\-]+", token) and not skip.search(token):
                product_tokens.add(token.casefold())
        counts.update(product_tokens)
    return counts, valid_products


@app.get("/api/overview")
@lru_cache(maxsize=1)
def overview():
    gc, sp = read_csv(COSMETICS), read_csv(PRODUCTS)
    gc_ingredients, gc_valid = ingredient_counts(gc)
    rating_summary = summary(sp.get("rating", pd.Series(dtype=float)))
    price_summary = summary(sp.get("price_usd", pd.Series(dtype=float)))
    rating_price_r, rating_price_n = pearson(sp.get("price_usd", []), sp.get("rating", []))
    categories = sp.copy()
    categories["rating"] = num(categories.get("rating", pd.Series(dtype=float)))
    categories["price_usd"] = num(categories.get("price_usd", pd.Series(dtype=float)))
    cat_summary = []
    if not categories.empty:
        c = categories.dropna(subset=["primary_category", "rating"]).groupby("primary_category").agg(n=("rating", "size"), mean_rating=("rating", "mean"), median_rating=("rating", "median")).reset_index().sort_values("n", ascending=False).head(8)
        cat_summary = [{"category": str(r.primary_category), "n": int(r.n), "mean": float(r.mean_rating), "median": float(r.median_rating)} for r in c.itertuples()]
    ingredient_top = [{"name": name.title(), "count": int(count), "pct": (100 * count / gc_valid if gc_valid else 0)} for name, count in gc_ingredients.most_common(24)]
    skincare = gc[gc.get("category_group", pd.Series(index=gc.index, dtype=str)).fillna("").str.casefold().eq("skin care")]
    skin_counts, skin_valid = ingredient_counts(skincare)
    skincare_top = [{"name": name.title(), "count": int(count), "pct": (100 * count / skin_valid if skin_valid else 0)} for name, count in skin_counts.most_common(24)]
    rated = num(sp.get("rating", pd.Series(dtype=float))).dropna()
    rating_bins = [{"name": f"{i} star", "count": int(((rated >= i) & (rated < i + 1)).sum())} for i in range(1, 5)]
    rating_bins.append({"name": "5 star", "count": int((rated == 5).sum())})
    prices = num(sp.get("price_usd", pd.Series(dtype=float))).dropna()
    price_edges = [0, 25, 50, 100, 200, 500, math.inf]
    price_names = ["$0–25", "$25–50", "$50–100", "$100–200", "$200–500", "$500+"]
    price_bins = [{"name": label, "count": int(((prices >= lo) & (prices < hi)).sum())} for label, lo, hi in zip(price_names, price_edges, price_edges[1:])]
    pairs = pd.DataFrame({"price": num(sp.get("price_usd", pd.Series(dtype=float))), "rating": num(sp.get("rating", pd.Series(dtype=float)))}).dropna()
    if len(pairs) > 180:
        pairs = pairs.iloc[[round(i * (len(pairs) - 1) / 179) for i in range(180)]]
    scatter = [{"price": float(row.price), "rating": float(row.rating)} for row in pairs.itertuples()]
    gc_missing = {key: int(gc[key].isna().sum()) for key in ["product_name", "ingredients_text", "ingredient_count", "ecoscore_score"] if key in gc}
    sp_missing = {key: int(sp[key].isna().sum()) for key in ["rating", "price_usd", "ingredients", "primary_category"] if key in sp}
    groups = gc.get("category_group", pd.Series(dtype=str)).fillna("Unspecified").value_counts().head(8)
    group_counts = [{"category": str(k), "count": int(v)} for k, v in groups.items()]
    ingredient_counts_numeric = num(gc.get("ingredient_count", pd.Series(dtype=float))).dropna()
    count_edges = [0, 5, 10, 15, 20, 30, 50, math.inf]
    count_labels = ["0–4", "5–9", "10–14", "15–19", "20–29", "30–49", "50+"]
    count_distribution = [{"name": label, "count": int(((ingredient_counts_numeric >= lo) & (ingredient_counts_numeric < hi if hi < math.inf else ingredient_counts_numeric <= hi)).sum())} for label, lo, hi in zip(count_labels, count_edges, count_edges[1:])]
    skin_ingredient_counts = num(skincare.get("ingredient_count", pd.Series(dtype=float))).dropna()
    skincare_count_distribution = [{"name": label, "count": int(((skin_ingredient_counts >= lo) & (skin_ingredient_counts < hi if hi < math.inf else skin_ingredient_counts <= hi)).sum())} for label, lo, hi in zip(count_labels, count_edges, count_edges[1:])]
    gc_preview_columns = [x for x in ["product_name", "category_group", "ingredient_count", "ecoscore_grade"] if x in gc]
    preview_gc = gc.loc[gc.product_name.notna(), gc_preview_columns].fillna("—").head(8).to_dict("records") if "product_name" in gc else []
    preview_sp = sp[[x for x in ["product_name", "primary_category", "price_usd", "rating"] if x in sp]].fillna("—").head(8).to_dict("records")
    local_review_files = review_files()
    return {
        "datasets": [
            {"id":"cosmetics", "name":"Global Cosmetics & Personal Care", "source":"Open Beauty Facts · Global Cosmetics", "source_url":"https://huggingface.co/datasets/EduDevCommons/global-cosmetics", "path":COSMETICS.relative_to(ROOT).as_posix(), "file_bytes":COSMETICS.stat().st_size if COSMETICS.exists() else 0, "rows":len(gc), "columns":len(gc.columns), "unit":"Product record", "role":"Ingredient patterns, category mix, recorded claims and Eco-Score coverage.", "missing":gc_missing, "preview":preview_gc, "fields":["product_name","category_group","ingredients_text","ingredient_count","is_vegan","ecoscore_score"], "valid_ingredients":gc_valid},
            {"id":"sephora", "name":"Sephora Product Catalogue", "source":"Sephora Products and Skincare Reviews · product_info.csv", "source_url":"https://www.kaggle.com/datasets/nadyinky/sephora-products-and-skincare-reviews", "path":PRODUCTS.relative_to(ROOT).as_posix(), "file_bytes":PRODUCTS.stat().st_size if PRODUCTS.exists() else 0, "rows":len(sp), "columns":len(sp.columns), "unit":"Product record / variation", "role":"Product price, catalogue rating and category comparisons.", "missing":sp_missing, "preview":preview_sp, "fields":["product_name","brand_name","primary_category","price_usd","rating","ingredients"], "review_files":len(local_review_files)}
        ],
        "ingredients":{"valid_products":gc_valid,"top":ingredient_top,"skincare_records":int(len(skincare)),"skincare_valid_products":skin_valid,"skincare_top":skincare_top,"categories":group_counts,"ingredient_count_summary":summary(ingredient_counts_numeric),"skincare_ingredient_count_summary":summary(skin_ingredient_counts),"ingredient_count_distribution":count_distribution,"skincare_ingredient_count_distribution":skincare_count_distribution,"method":"Comma-delimited tokens in listed ingredient text, counted once per eligible product record. Text is crowd-sourced and can be incomplete, noisy or truncated; token variants are not synonym-merged."},
        "products":{"rating":rating_summary,"price":price_summary,"correlation":rating_price_r,"correlation_n":rating_price_n,"categories":cat_summary,"rating_distribution":rating_bins,"price_distribution":price_bins,"scatter_sample":scatter},
        "reviews":{"files_found":len(local_review_files),"available":bool(local_review_files),"note":"Review-level analyses are available only when local review chunks are present. Review rows are clustered within products."},
        "limitations":["Global Cosmetics includes multiple personal-care categories; ingredient rankings cover records with non-empty ingredient text across the file, while category filters identify the skin-care subset.","Product catalogue ratings summarize product-level values, not individual customer-review rows.","A missing value means unrecorded, not zero.","Category and price associations do not establish that price or ingredients cause ratings."]
    }


@app.get("/api/datasets", response_model=list[DatasetSummary], tags=["Datasets"])
def datasets():
    return overview()["datasets"]


@app.get("/api/datasets/{dataset_id}/preview", response_model=DatasetPreview, tags=["Datasets"])
def dataset_preview(dataset_id: str, limit: int = 10):
    if dataset_id not in {"cosmetics", "sephora"}:
        raise HTTPException(status_code=404, detail="Dataset not found. Use cosmetics or sephora.")
    dataset = next(item for item in overview()["datasets"] if item["id"] == dataset_id)
    return {"available": bool(dataset["rows"]), "dataset_id": dataset_id, "columns": list(dataset["preview"][0].keys()) if dataset["preview"] else [], "rows": dataset["preview"][:max(0, min(limit, 50))], "sample_is_first_rows": True}


@app.get("/api/datasets/{dataset_id}/quality", response_model=QualityReport, tags=["Datasets"])
def dataset_quality(dataset_id: str):
    if dataset_id == "cosmetics":
        frame, key, key_name = read_csv(COSMETICS), "code", "barcode code"
    elif dataset_id == "sephora":
        frame, key, key_name = read_csv(PRODUCTS), "product_id", "product_id"
    else:
        raise HTTPException(status_code=404, detail="Dataset not found. Use cosmetics or sephora.")
    if frame.empty:
        raise HTTPException(status_code=503, detail="Source CSV is not available locally.")
    missing = frame.isna().sum().sort_values(ascending=False)
    duplicate_keys = int(frame[key].duplicated(keep="first").sum()) if key in frame else None
    return {"available": True, "rows": len(frame), "columns": len(frame.columns), "missing_by_column": [{"column": str(name), "missing": int(count), "percent": float(100 * count / len(frame))} for name, count in missing.items()], "duplicate_key": key_name, "duplicate_key_rows": duplicate_keys, "exact_duplicate_rows": int(frame.duplicated().sum()), "key_note": "Repeated IDs may represent variations or repeated catalogue records; they are reported and not automatically removed."}


@app.get("/api/ingredients")
def ingredients():
    return overview()["ingredients"]


@app.get("/api/ingredients/search", tags=["Ingredients"])
def search_ingredients(scope: str = "skincare", q: str = "", limit: int = Query(100, ge=1, le=200)):
    """Search the full parsed ingredient-token set without bloating overview responses."""
    frame = read_csv(COSMETICS)
    if scope.casefold() in {"all", "global", "all products"}:
        selected = frame
        actual_scope = "all"
    else:
        mask = frame.get("category_group", pd.Series(index=frame.index, dtype=str)).fillna("").str.casefold().eq("skin care")
        selected = frame.loc[mask]
        actual_scope = "skincare"
    counts, denominator = ingredient_counts(selected)
    query = q.strip().casefold()
    matched = [(name, count) for name, count in counts.most_common() if query in name]
    items = [{"name": name.title(), "count": int(count), "pct": float(100 * count / denominator) if denominator else 0.0} for name, count in matched[:limit]]
    return {"scope": actual_scope, "eligible_records": denominator, "total_matching_tokens": len(matched), "items": items}


@app.get("/api/products", tags=["Products"])
def product_catalogue(
    search: str = "",
    category: str = "",
    min_price: float | None = None,
    max_price: float | None = None,
    min_rating: float | None = None,
    sort: str = "popular",
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=48),
):
    """Search and page through actual Sephora skincare catalogue records."""
    frame = read_csv(PRODUCTS)
    if frame.empty:
        return {"items": [], "total": 0, "page": page, "page_size": page_size, "categories": []}

    data = frame.copy()
    primary = data.get("primary_category", pd.Series(index=data.index, dtype=str)).fillna("").astype(str).str.casefold()
    data = data.loc[primary.eq("skincare")].copy()
    data["price_usd"] = num(data.get("price_usd", pd.Series(index=data.index, dtype=float)))
    data["rating"] = num(data.get("rating", pd.Series(index=data.index, dtype=float)))
    data["reviews"] = num(data.get("reviews", pd.Series(index=data.index, dtype=float)))
    data["secondary_category"] = data.get("secondary_category", pd.Series(index=data.index, dtype=str)).fillna("Unspecified").astype(str)
    categories = sorted(data["secondary_category"].dropna().unique().tolist())

    if category:
        data = data.loc[data["secondary_category"].str.casefold().eq(category.casefold())]
    if min_price is not None:
        data = data.loc[data["price_usd"].ge(min_price)]
    if max_price is not None:
        data = data.loc[data["price_usd"].le(max_price)]
    if min_rating is not None:
        data = data.loc[data["rating"].ge(min_rating)]
    query = search.strip().casefold()
    if query:
        search_columns = [c for c in ["product_name", "brand_name", "secondary_category", "tertiary_category", "ingredients"] if c in data]
        searchable = data[search_columns].fillna("").astype(str).agg(" ".join, axis=1).str.casefold()
        data = data.loc[searchable.str.contains(query, regex=False)]

    sort_columns = {
        "name": ("product_name", True),
        "price_low": ("price_usd", True),
        "price_high": ("price_usd", False),
        "rating": ("rating", False),
        "popular": ("loves_count", False),
    }
    sort_column, ascending = sort_columns.get(sort, sort_columns["popular"])
    if sort_column in data:
        data = data.sort_values(sort_column, ascending=ascending, na_position="last", kind="stable")
    total = len(data)
    start = (page - 1) * page_size
    wanted = ["product_id", "product_name", "brand_name", "primary_category", "secondary_category", "tertiary_category", "price_usd", "rating", "reviews", "loves_count", "ingredients", "size", "highlights"]
    wanted = [column for column in wanted if column in data]
    records = data.iloc[start:start + page_size][wanted].astype(object).where(pd.notna(data.iloc[start:start + page_size][wanted]), None).to_dict("records")
    return {"items": records, "total": total, "page": page, "page_size": page_size, "categories": categories}


@app.get("/api/products/{product_id}", tags=["Products"])
def product_detail(product_id: str):
    """Return the recorded fields for one catalogue product/variation."""
    frame = read_csv(PRODUCTS)
    if frame.empty or "product_id" not in frame:
        raise HTTPException(status_code=404, detail="Product catalogue is unavailable.")
    found = frame.loc[frame["product_id"].astype(str).eq(product_id)]
    if found.empty:
        raise HTTPException(status_code=404, detail="Product not found in the local catalogue.")
    row = found.iloc[0]
    if str(row.get("primary_category", "")).casefold() != "skincare":
        raise HTTPException(status_code=404, detail="This product is outside the skincare catalogue view.")
    fields = ["product_id", "product_name", "brand_name", "primary_category", "secondary_category", "tertiary_category", "price_usd", "rating", "reviews", "loves_count", "ingredients", "size", "variation_desc", "highlights"]
    result = {}
    for key in fields:
        if key not in row.index:
            continue
        value = row.get(key)
        if pd.isna(value):
            result[key] = None
        elif hasattr(value, "item"):
            result[key] = value.item()
        else:
            result[key] = value
    return result


@app.get("/api/ratings")
def ratings():
    return overview()["products"]


@app.get("/api/statistics")
@lru_cache(maxsize=1)
def statistics():
    return analyze_products(read_csv(PRODUCTS), read_csv(COSMETICS))


@app.get("/api/reviews")
def reviews():
    paths = tuple(str(path) for path in review_files())
    if not paths:
        return {"available": False, "reason": "No local review_*.csv files were found under sephora/ or datasets/raw/sephora/.", "review_text_sent_to_browser": False}
    result = summarize_review_files(paths, str(PRODUCTS))
    result["review_text_sent_to_browser"] = False
    return result


@app.get("/api/findings")
def findings():
    data = overview()
    stats_result = analyze_products(read_csv(PRODUCTS), read_csv(COSMETICS))
    reviews_result = {"available": bool(review_files()), "note": "Review-level detail is in /api/reviews; product-catalogue findings remain separately labelled."}
    return {"ingredients": data["ingredients"], "products": data["products"], "statistical_results": stats_result, "reviews": reviews_result, "limitations": data["limitations"]}


@app.get("/api/health")
def health():
    return {"ok": True}


app.mount("/", StaticFiles(directory=FRONTEND, html=True), name="frontend")
