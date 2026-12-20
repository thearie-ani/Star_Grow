# Member 1 — Project Lead, Data and Statistics

**Branch:** `feature/statistical-analysis`

**Role:** Core technical and analytical lead. You do not own visual design.

## Folder ownership

- `backend/` — data loading, cleaning, statistical functions and API.
- `frontend/src/pages/ingredients/`, `ratings/`, `statistics/`, `findings/` — connect analysis results to the MVP pages.
- `frontend/src/app/`, `layouts/`, shared components and types — coordinate shared contracts and integration.
- Root setup and dependency files — coordinate changes and explain them in the PR.

## Finish checklist

- [ ] Audit the actual CSVs before reporting data sizes, columns or findings; document provenance/license and cleaning choices.
- [ ] Keep raw inputs unchanged and handle missing values, duplicates and invalid types explicitly.
- [ ] Create a maintainable backend that loads product-level data and processes large review chunks in batches/on the backend.
- [ ] Define stable API contracts early and share the shapes with Members 2 and 3.
- [ ] Implement Lecture 1–8 methods only when supported by real variables; include assumptions, sample sizes, effect sizes/confidence intervals and p-values as appropriate.
- [ ] Keep product-level and review-level conclusions distinct; account for repeated reviews per product.
- [ ] Build ingredient, rating/price, statistical lab and findings pages around actual calculations.
- [ ] Include clear loading, missing-data, unavailable-analysis and error states.
- [ ] Add install/run guidance and complete the demo path after integration.
- [ ] Integrate teammate PRs, resolve conflicts with file owners and keep `main` demo-ready.

## Done when

All displayed findings trace to the actual data and documented methods; the app runs from README instructions; the lecturer demo completes without broken navigation or misleading values.

## Keep out of your scope

Do not take over the Home page visual design or Dataset Explorer documentation. Members 2 and 3 own those bounded tasks.
