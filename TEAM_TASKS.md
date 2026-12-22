# Team Tasks and Git Workflow

## Member 1 — You: Project Lead, UI Designer, Analytics and Tester

**Branch:** `feature/statistical-analysis` → PR into `dev`

**Own:** `frontend/src/app/`, `layouts/`, `components/`, `styles/`, `services/`, `types/`, `charts/`, `pages/home/`, all of `backend/`, and project testing/integration.

**Finish:**

- [x] Set the botanical editorial visual system (ivory `#F8F4EC`, sage `#A6AD91`, forest `#35483A`, dusty rose `#D7A9A0`, beige `#E9DDCC`, charcoal `#38352F`; serif headings and clear sans-serif body).
- [x] Build responsive shared navigation/shell and Home page that explains the project and routes to all five analytics areas.
- [x] Load existing files from `global_cosmetics/` and `sephora/` without moving or modifying raw files; verify actual dimensions and document cleaning.
- [x] Implement backend metadata/preview/quality endpoints and actual supported ingredient, rating, statistical and findings results.
- [x] Implement lectures 1–8 where data supports them, with suitable assumptions, sample sizes, p-values and effect sizes/intervals; explain unavailable methods honestly.
- [x] Define API response shapes for Members 2 and 3; process reviews on the backend and keep them out of browser payloads.
- [ ] Integrate both page groups and complete automated plus manual responsive, navigation and data-result testing. The local MVP is integrated; automated tests and API checks pass, but a visual browser pass remains.
- [ ] Promote the verified milestone from `dev` to `main` after the feature is merged into the remote integration branch.

**Member 1 verification:** `python -m unittest discover -s backend/tests -v` passes (6 tests). Local smoke checks returned HTTP 200 for health, dataset, preview, quality, ingredient, rating, statistics, findings and reviews endpoints. The review endpoint aggregated all 1,094,411 local rows without returning review text or author IDs. The feature branch is pushed. Opening the PR, visual browser QA, and merging/promoting the milestone are still pending; GitHub CLI is not installed in the current environment.

**Done when:** the app runs from documented commands, all three questions are answered from actual supported data, every page is connected, testing passes and the lecturer journey works without misleading values.

## Member 2 — Dataset Explorer and Ingredient Insights

**Branch:** `feature/dataset-explorer` → PR into `dev`

**Own:** `frontend/src/pages/datasets/` and `frontend/src/pages/ingredients/`. Do not edit shared styles/navigation, backend, shared API types or Member 3's folders.

**Finish:**

- [ ] Build Dataset Explorer for both root data folders with source, verified dimensions, variable list, small preview and data-quality/missingness information from the API.
- [ ] Build Ingredient Insights using Global Cosmetics: ingredient frequency, category distribution and ingredient-count summary/distribution where supported.
- [ ] Use actual API responses and show clear loading, unavailable-data, empty and error states; do not invent rows, counts or results.
- [ ] Follow Member 1's shared UI tokens/components and keep all page-specific code in the two owned folders.
- [ ] Write page content in plain language so a lecturer can understand the fields and ingredient findings.

**Done when:** both pages are navigable and responsive, present real supported values, explain data limits and work cleanly when a dataset/API is unavailable.

## Member 3 — Ratings, Statistical Lab and Findings

**Branch:** `feature/ratings-lab-findings` → PR into `dev`

**Own:** `frontend/src/pages/ratings/`, `statistics/` and `findings/`. Do not edit shared styles/navigation, backend, shared API types or Member 2's folders.

**Finish:**

- [ ] Build Rating & Price with category filter, rating distribution/category comparisons, price distribution and price-rating relationship using API results.
- [ ] Build Statistical Lab with clear sections for Lectures 1–8. Explain purpose, variables, method, assumptions, returned results and meaning; show unsupported methods as unavailable with a reason.
- [ ] Build Research Findings that answers all three questions from returned results and includes limitations; do not claim price or ingredients cause ratings.
- [ ] Distinguish product-level from review-level results when provided and show sample sizes/uncertainty information.
- [ ] Follow Member 1's shared UI tokens/components and keep page-specific code in the three owned folders.

**Done when:** the three pages explain supported results in plain language, use no fabricated values, show helpful loading/unavailable/error states and navigate as part of the full MVP.

## Shared Git rules

- `main` is the stable demo branch. `dev` is the team integration branch.
- All feature branches start from `dev`. Open every feature PR into `dev`, not `main`.
- Member 1 reviews and merges PRs into `dev`, tests the integrated project and promotes a stable milestone to `main`.
- Work only in your owned folders; coordinate shared API/layout changes with Member 1 before editing.
- Review `git status` and add only your files. Never force-add the ignored review CSVs.

After the project lead confirms the latest `dev` is pushed, each member uses:

```bash
git fetch origin
git switch <your-branch>
git merge origin/dev
```

For a new checkout, clone the repo then track your branch, for example:

```bash
git clone https://github.com/thearie-ani/Star_Grow.git
cd Star_Grow
git switch --track origin/feature/dataset-explorer
```

Use `feature/statistical-analysis` for Member 1 and `feature/ratings-lab-findings` for Member 3. Commit and push only your branch, then open a PR with base branch `dev`.
