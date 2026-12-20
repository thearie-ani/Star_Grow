# Member 1 — Project Lead, UI Designer and Analytics Lead

**Branch:** `feature/statistical-analysis`

You own the visual design and the core technical/analytical work. Members 2 and 3 have small, independent tasks and follow your design/API guidance.

## Folder ownership

- `frontend/src/styles/`, `layouts/`, `components/`, `app/` — design tokens, shared shell, navigation and routes.
- `frontend/src/pages/home/` — Home / Overview page and overall visual direction.
- `frontend/src/pages/ingredients/`, `ratings/`, `statistics/`, `findings/` and `frontend/src/charts/` — analytical pages and charts.
- `backend/` — data loading, preprocessing, statistical functions and API.
- Root setup/dependency files — coordinate changes and explain them in your PR.

## Finish checklist

- [ ] Set the botanical editorial design system: warm ivory `#F8F4EC`, soft sage `#A6AD91`, forest green `#35483A`, dusty rose `#D7A9A0`, warm beige `#E9DDCC`, charcoal `#38352F`, serif headings and readable sans-serif body.
- [ ] Build a clear, responsive shared shell and Home page that explains the project to first-time users and lecturers.
- [ ] Audit actual CSVs before reporting sizes or findings; document source, license and cleaning choices.
- [ ] Keep raw inputs unchanged and handle missing values, duplicates and invalid types explicitly.
- [ ] Create a maintainable backend that processes large review data on the backend, not in the browser.
- [ ] Define the shared route, design-token and API contracts early for Members 2 and 3.
- [ ] Implement supported Lectures 1–8 methods with assumptions, sample sizes, effect sizes/confidence intervals and p-values as appropriate.
- [ ] Keep product-level and review-level conclusions distinct and account for repeated reviews per product.
- [ ] Connect actual calculations to the analytics pages; include loading, missing-data, unavailable-analysis and error states.
- [ ] Integrate teammate PRs, resolve conflicts with file owners and keep `main` demo-ready.
- [ ] Add install/run instructions and complete the lecturer demo path after integration.

## Done when

The full MVP uses a consistent design that you own, all displayed findings trace to verified data and documented methods, and the app can be run and demonstrated without broken navigation or misleading values.
