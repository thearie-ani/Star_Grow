# Project Flow

## MVP goal

Build a polished, working statistics-course dashboard for **Glow & Grow: Discovering Skincare Trends with Data**. It answers three questions with the supplied data:

1. What ingredients appear most often in skincare products?
2. Do customer ratings differ between product categories?
3. Is product price related to customer ratings?

The six primary user-facing areas are Home, Products, Ingredients, Compare, Insights, and About & Methodology. Product browsing and comparison expose recorded catalogue fields for exploration; they do not provide skincare recommendations or medical advice. Accounts, checkout, and AI advice remain out of scope.

## Build sequence

1. **Agree foundations:** Member 1 confirms dataset paths/columns, UI tokens, route names and backend response shapes. Local source files live under `datasets/global_cosmetics/` and `datasets/raw/sephora/`; the backend also recognizes the original root paths for existing checkouts.
2. **Build backend and shared UI:** Member 1 builds the visual system/shared shell/Home page, dataset loading and cleaning, statistics and API. Share stable API shapes before dependent pages connect.
3. **Build page groups in parallel:** Member 2 builds Dataset Explorer and Ingredient Insights. Member 3 builds Rating & Price, Statistical Lab and Research Findings. Both use Member 1's shared styles/API and work only in their assigned folders.
4. **Integrate through Git:** each feature branch opens a PR into `dev`. Member 1 reviews and integrates; `main` stays stable.
5. **Verify and prepare lecturer presentation:** Member 1 owns all testing, responsive/interaction checks, data-to-result checks and demo readiness. No teammate has a separate testing/demo task.

## Statistical and data rules

- Inspect the real files. Report sizes from the course report only as expected figures until verified after cleaning.
- Keep raw files unchanged. Document cleaning and exclusions.
- Use actual dataset values only. Never fabricate records, dates, results or demonstration statistics.
- Process and aggregate the large review files on the backend. Never load all reviews into the browser.
- Distinguish review-level and product-level sample units and account for repeated reviews per product.
- Use ANOVA only with suitable checks/fallbacks; use chi-square only with appropriate categorical data/expected counts; report effect sizes/intervals alongside p-values where suitable.
- Correlation/regression shows association, not causation. Run time-series analysis only if actual dates and enough coverage support it.
- If a file or method is unavailable, show a clear explanation instead of a made-up value.

## Lecturer walkthrough

Member 1 tests the final app and prepares this journey: Home and research questions → datasets and limitations → ingredient patterns → rating/category and price analyses → one or more statistical methods → plain-language findings and limits. The report's expected counts are not findings.

## Implemented MVP stack

- Frontend: semantic HTML, browser JavaScript modules and CSS. The app is served by FastAPI; it has no Node build step.
- Backend: Python, FastAPI, Pandas, NumPy, SciPy and Statsmodels.
- Data: source CSVs under `datasets/global_cosmetics/` and `datasets/raw/sephora/`; large review chunks stay local and ignored. Processed outputs go under ignored `datasets/processed/`.
- Automated checks: Python `unittest` cases in `backend/tests/`.
