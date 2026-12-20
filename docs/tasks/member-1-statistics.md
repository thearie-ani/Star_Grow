# Member 1 — Project Lead, UI Designer and Analytics Lead

**Branch:** `feature/statistical-analysis` (merge PR into `dev`)

You own visual design and the core technical/analytical work. Members 2 and 3 each build a coherent group of connected pages and documentation in their own folders, following your design/API guidance.

## Folder ownership

- `frontend/src/styles/`, `layouts/`, `components/`, `app/` — design tokens, shared shell, navigation and routes.
- `frontend/src/pages/home/` — Home / Overview page and overall visual direction.
- `frontend/src/charts/` — shared chart primitives; analytics page folders are owned by Members 2 and 3.
- `backend/` — data loading, preprocessing, statistical functions and API.
- `docs/API_CONTRACTS.md` and `docs/STATISTICAL_METHODS.md` — shared API and methods contracts.
- Root setup/dependency files — coordinate changes and explain them in your PR.

## Finish checklist

- [ ] Set the botanical editorial design system: warm ivory `#F8F4EC`, soft sage `#A6AD91`, forest green `#35483A`, dusty rose `#D7A9A0`, warm beige `#E9DDCC`, charcoal `#38352F`, serif headings and readable sans-serif body.
- [ ] Build a clear, responsive shared shell and Home page that explains the project to first-time users and lecturers.
- [ ] Audit actual CSVs before reporting sizes or findings; document source, license and cleaning choices.
- [ ] Keep raw inputs unchanged and handle missing values, duplicates and invalid types explicitly.
- [ ] Create a maintainable backend that processes large review data on the backend, not in the browser.
- [ ] Define and publish the shared route, design-token and API contracts before Members 2 and 3 connect their pages.
- [ ] Implement supported Lectures 1–8 methods with assumptions, sample sizes, effect sizes/confidence intervals and p-values as appropriate.
- [ ] Keep product-level and review-level conclusions distinct and account for repeated reviews per product.
- [ ] Publish response contracts and integrate Member 2 and Member 3 pages with actual calculations; include loading, missing-data, unavailable-analysis and error states.
- [ ] Review teammate PRs into `dev`, resolve conflicts with file owners and keep `dev` demo-ready; merge `dev` into `main` only for a stable milestone.
- [ ] Add install/run instructions and complete the lecturer demo path after integration.

## Done when

The full MVP uses a consistent design that you own, all displayed findings trace to verified data and documented methods, and the app can be run and demonstrated without broken navigation or misleading values.
