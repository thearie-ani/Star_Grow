# Glow & Grow

**Discover, Understand & Compare Skincare** — a botanical editorial data application by team `hallo_mate`.

The app includes a searchable skincare catalogue, ingredient frequency guide, side-by-side product comparison, statistical insights, and project methodology. It explores ingredient text in Global Cosmetics and price, catalogue ratings, and reviews in Sephora data. It is a research and teaching tool, not shopping or medical advice.

## Run locally

Use Python 3.10 or newer from the repository root:

```powershell
python -m pip install -r backend/requirements.txt
python backend/run.py
```

Open <http://127.0.0.1:8000>. If that port is already in use, stop the other server with Ctrl+C in its terminal or run `python backend/run.py --port 8001` and open <http://127.0.0.1:8001>.

The FastAPI backend reads these local source files without modifying them. It accepts the organized `datasets/` paths and the original root paths. Review CSVs stay local and are read in chunks by the backend only when review analysis is opened; review text and author IDs are not returned by the API. Product search and pagination read the 8,494-row catalogue through Pandas; product photos and descriptions are not present in that source and are not invented by the app.

## Data and analysis units

- `datasets/global_cosmetics/cosmetics.csv`: **3,913 rows × 56 columns**, one product record; used for ingredient frequency, ingredient counts, category mix and recorded claims.
- `datasets/raw/sephora/product_info.csv`: **8,494 rows × 27 columns**, one product record or variation; used for product price and catalogue rating.
- `datasets/raw/sephora/reviews_*.csv`: five local review chunks, **1,094,411 review rows**; used for review-rating and recommendation summaries and submission-month trends. Reviews repeat products, so review-level rates are descriptive; category mean ratings also use each product’s average review rating.

These are raw dimensions, not a single cleaned sample size. Missing numeric fields are excluded per calculation. Exact duplicate rows and repeated key values are reported; IDs are not automatically dropped because variations can be meaningful. Review chunk row indices restart per file and are not treated as global review IDs.

Ingredient tokens are conservatively split on commas and semicolons, counted once per eligible product, and not synonym-merged. Global Cosmetics includes personal-care categories beyond skincare. Missing ingredient text means unrecorded, not zero. Ingredient images are illustrative botanical photography because the sources do not include ingredient-specific images.

## API

Interactive endpoint documentation: <http://127.0.0.1:8000/docs>.

- `/api/datasets`, `/api/datasets/{id}/preview`, `/api/datasets/{id}/quality`
- `/api/products`, `/api/products/{product_id}` (skincare search, filters, sorting, pagination, recorded details)
- `/api/ingredients`, `/api/ingredients/search`, `/api/ratings`, `/api/statistics`, `/api/reviews`, `/api/findings`
- `/api/overview`, `/api/health`

The statistics endpoint scopes the project questions to Sephora skincare records and reports probability, Welch group comparisons, ANOVA diagnostics, categorical association, correlation and robust regression. Review activity is kept at review level; monthly trend uncertainty uses HAC standard errors, and a three-month moving-average forecast is scored on a chronological holdout. Submission month is not product-use season.

## Verification

Run the backend unit tests from the repository root:

```powershell
python -m unittest discover -s backend/tests -v
```

The local app serves the static frontend and API together. The six navigation areas are Home, Products, Ingredients, Compare, Insights, and About & Methodology. The catalogue supports name, brand, category, and ingredient-text search, price/rating filters, sorting, pagination, and product detail panels. Compare selections are saved in browser local storage and show recorded fields without declaring a winner.

## Full analysis notebook

[`notebooks/GLOW_GROW_FULL_ANALYSIS.ipynb`](notebooks/GLOW_GROW_FULL_ANALYSIS.ipynb) documents source inspection, preparation rules, EDA, all eight lecture methods, review time series and dashboard-ready results. Install `matplotlib` and Jupyter in addition to the backend requirements before running all cells.

The notebook writes the analysis-ready product files under `datasets/processed/` without changing source CSVs. The application calls the same existing product-analysis service used by the notebook; review summaries remain chunked and separate. To regenerate the lecturer report from the repository root, run `python notebooks/build_lecturer_report.py`. The current report is [`Glow_Grow_Statistical_Analysis_Report.docx`](Glow_Grow_Statistical_Analysis_Report.docx).

## Sources

- [Global Cosmetics dataset](https://huggingface.co/datasets/EduDevCommons/global-cosmetics) and [Open Beauty Facts](https://world.openbeautyfacts.org/)
- [Sephora Products and Skincare Reviews](https://www.kaggle.com/datasets/nadyinky/sephora-products-and-skincare-reviews)

The datasets do not establish Cambodian consumer behavior or causation between an ingredient, a price, and an outcome.
