# Member 1 — Project Lead, Data and Statistics

**Branch:** `feature/statistical-analysis`

## Own

- Project architecture and backend under `backend/`.
- Dataset loading, validation, cleaning and aggregation.
- Reusable statistical methods and API/data contracts.
- Integration, final quality review and lecturer demo journey.

## Finish

- [ ] Inspect the actual CSV files and record row/column counts, missingness and duplicates.
- [ ] Keep raw inputs unchanged; document every cleaning and exclusion decision.
- [ ] Build safe loaders for the Global Cosmetics file, Sephora products and optional large review chunks.
- [ ] Aggregate large review data on the backend; never load all reviews in the browser.
- [ ] Implement supported descriptive statistics, ANOVA alternatives, chi-square, correlation/regression and date analysis only where data supports them.
- [ ] Report assumptions, sample sizes, effect sizes and confidence intervals with p-values where relevant.
- [ ] Separate product-level from review-level analyses and state limitations.
- [ ] Define API response shapes and coordinate them before other pages consume them.
- [ ] Connect the real-data results to the relevant dashboard views; label empty/unavailable analysis clearly.
- [ ] Update README run instructions and prepare a short demo path after the app exists.

## Done when

No displayed research statistic is invented; inputs and exclusions are traceable; methods have appropriate checks; the backend handles missing/invalid data clearly; and the integrated app can explain all three research questions in plain language.

## Do not own

Do not take over the Home page or Dataset Explorer owned by Members 2 and 3. Coordinate changes to shared shell/API contracts first.
