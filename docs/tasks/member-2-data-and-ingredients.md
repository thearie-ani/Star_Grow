# Member 2 — Dataset Explorer and Ingredient Insights

**Branch:** `feature/dataset-explorer`

**Task size:** medium and bounded. This is frontend work; no backend implementation or statistical test coding.

## Folder ownership

- `frontend/src/pages/datasets/` — Dataset Explorer page and page-specific components.
- `frontend/src/pages/ingredients/` — Ingredient Insights page and page-specific components.
- `docs/DATA_DICTIONARY.md` — verified descriptions of the supplied data.
- Do not edit shared layout, global design tokens, API/backend code, or other page folders. Follow the contracts supplied by Member 1.

## Finish checklist

- [ ] Inspect the real files under `global_cosmetics/` and `sephora/`; confirm headers and actual dimensions where practical. Treat report sizes as estimates until verified.
- [ ] Document source files, key fields, missingness/quality notes, and the different purpose of product and review data in the data dictionary.
- [ ] Build a Dataset Explorer for Global Cosmetics and Sephora with dataset selection, source/verified metadata, variable list, small preview, missingness summary and helpful quality notes.
- [ ] Build Ingredient Insights using the Global Cosmetics data/API: common ingredient view, category distribution and ingredient-count summary/distribution when available.
- [ ] Use the real API contract from `docs/API_CONTRACTS.md`; do not make up records, data sizes or values.
- [ ] Include useful loading, empty, unavailable-data and error states. Clearly explain if the API or a dataset is not ready.
- [ ] Use Member 1's design tokens/shared components. Keep implementation and styles within the two assigned page folders.
- [ ] Check desktop and mobile layout and links to/from the shared navigation.
- [ ] Submit a PR into `dev` with screenshots, what was checked and remaining gaps.

## Done when

Both pages help a lecturer understand the two data sources and answer the ingredient question from actual supported data, with no invented findings, usable empty states and no broken navigation.
