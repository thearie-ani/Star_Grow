# Member 3 — Rating Analysis, Statistical Lab and Findings

**Branch:** `feature/rating-lab-findings`

**Task size:** medium and bounded. This is frontend presentation work; statistical calculations remain in Member 1's backend.

## Folder ownership

- `frontend/src/pages/ratings/` — Rating & Price Analysis page.
- `frontend/src/pages/statistics/` — Statistical Analysis Lab page.
- `frontend/src/pages/findings/` — Research Findings page.
- `docs/demo/README.md` and `docs/qa-notes.md` — lecturer walkthrough and QA notes.
- Do not edit shared layout, global design tokens, API/backend code, or Member 2's page folders. Follow Member 1's contracts.

## Finish checklist

- [ ] Build a Rating & Price page that shows category filter, rating summaries/distribution, category comparison and price-rating relationship when supported by the API.
- [ ] Build a Statistical Lab organized around the eight lecture methods. Explain purpose, variables, method, assumptions, result and plain-language meaning using backend results; show an explicit unavailable state when a method is unsupported.
- [ ] Build Research Findings with answers to the three research questions, linked to calculated results and clear dataset limits.
- [ ] Use `docs/API_CONTRACTS.md`; do not calculate or invent findings in the page or imply that correlation proves causation.
- [ ] Distinguish review-level and product-level sample units when results provide both. Display sample sizes and uncertainty/effect measures when supplied.
- [ ] Follow Member 1's design tokens and use page-local components/styles only.
- [ ] Add a concise lecturer demo path in `docs/demo/README.md` and record reproducible navigation/responsive issues in `docs/qa-notes.md`.
- [ ] Check desktop/mobile layouts, navigation, loading, empty, unavailable and error states.
- [ ] Submit a PR into `dev` with screenshots, what was checked and remaining gaps.

## Done when

The three pages explain the ratings/price questions and course methods in plain English, are driven by real API responses, disclose limitations and work without misleading placeholders.
