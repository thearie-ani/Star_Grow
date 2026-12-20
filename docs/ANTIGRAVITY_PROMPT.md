# Antigravity Build Prompt — Glow & Grow MVP

Copy the prompt below into Antigravity when the team is ready to implement the application.

---

Act as a senior full-stack developer, statistics educator and UI/UX designer. Build a polished, functional university-course MVP in this existing repository.

## Project

**Glow & Grow: Discovering Skincare Trends with Data** by team `hallo_mate`. It is an educational statistics and skincare analytics application, not a shopping site. Its purpose is to help a lecturer and beginner understand evidence from two supplied datasets through a clear, elegant, interactive experience.

Answer these questions:

1. What are the most common ingredients in skincare products?
2. Do customer ratings differ between skincare product categories?
3. Is product price related to customer ratings?

Demonstrate Lectures 1–8: descriptive statistics, EDA, probability/distributions, hypothesis testing, ANOVA, chi-square, correlation/regression and time series where supported.

## Start with repository inspection

Read `README.md`, `TEAM_WORKFLOW.md`, `docs/PROJECT_STRUCTURE.md`, `docs/API_CONTRACTS.md`, `docs/DATA_DICTIONARY.md`, `docs/STATISTICAL_METHODS.md` and the member task files. Preserve the existing Git branches and repository history. Inspect actual data files before claiming counts, columns or results. Expected counts in the report are not verified truths. The canonical raw dataset folders are `global_cosmetics/` and `sephora/`; do not move or rename them. Large review chunks are intentionally excluded from Git and may be missing in another checkout.

Use React + TypeScript + Vite, Tailwind, Recharts and Lucide for the frontend. Use Python + FastAPI, Pandas, NumPy, SciPy and Statsmodels for backend analysis. Keep frontend display, API contracts, data loading and statistical functions separated and understandable for students.

## Visual and interaction direction

Create an elegant, botanical, editorial and minimalist visual identity: warm ivory `#F8F4EC`, soft sage `#A6AD91`, forest green `#35483A`, dusty rose `#D7A9A0`, warm beige `#E9DDCC`, charcoal `#38352F`; serif editorial headings and readable sans-serif body text. Keep charts calm, labeled and accessible. Use spacious layouts, responsive navigation, clear active states and useful loading, empty and error states. Avoid generic admin appearance, neon palettes, clutter, unnecessary animation and excessive gradients.

## MVP scope

Build six connected pages: Home / Overview, Dataset Explorer, Ingredient Insights, Rating & Price Analysis, Statistical Analysis Lab and Research Findings. Include working navigation, responsive layouts, small dataset previews, basic relevant filters and interactive charts. Present source, verified data dimensions, sample sizes, missingness and data-quality notes. Each research question needs a matching analysis and plain-language explanation.

Implement actual supported calculations. Check assumptions and report sample sizes, confidence intervals/effect sizes and p-values where appropriate. Compare categories using ANOVA with a suitable fallback when assumptions fail. Use chi-square only for suitable categorical variables and expected counts. Use Pearson/Spearman and regression for association; never claim causation. Treat reviews as clustered within products and distinguish review-level from product-level analysis. Run time-series methods only when actual valid dates and adequate coverage exist. Do not fabricate dates, records, findings or demo statistics. If necessary data are missing, explain what is missing and show a useful empty state.

Never send the full million-row review file to the browser. Load and aggregate on the backend. Keep raw inputs unchanged; document cleaning and exclusions. Never commit large review chunks or private data.

## Explicitly out of scope

Do not implement authentication, profiles, recommendations, an AI assistant/chatbot, skin diagnosis, routine personalization, e-commerce, product comparison shopping, community features or advanced machine learning. Do not build features described as future work in the project report.

## Team boundaries

- Member 1 (project lead) is the UI designer and owns the visual identity, shared shell, Home page, architecture, preprocessing, backend statistics, analysis pages, integration and final QC.
- Member 2 owns Dataset Explorer and Ingredient Insights pages plus the data dictionary; follow Member 1’s shared design tokens and API contract, and do not implement backend calculations.
- Member 3 owns Rating & Price, Statistical Lab and Research Findings pages plus the demo guide and basic QA; use API results rather than implementing backend calculations.
- Member 1 owns the visual system, shared shell, Home page, backend data/statistical services and integration.
- Respect separate feature branches and folder ownership. Feature PRs target `dev`; `main` remains stable. Avoid unrelated edits and coordinate shared routing/API contracts.

## Build and demo expectations

Implement in small reviewable phases: architecture and data audit; Member 1’s visual system/shared shell/contracts; backend data/statistical services; independent page groups on their assigned branches; integration into `dev`; charts/filters; documentation and demo journey. Keep `main` stable. Provide exact install/run instructions, dependency files, meaningful validation/tests for implemented behavior, and a lecturer demo path that walks from the Home page to findings. Use accessible labels and explain statistical limits in plain English. Do not claim a feature works unless it is implemented and checked.

Before coding, give a brief repository/data assessment and proposed phase order. Then implement the MVP in manageable changes, honoring the repository structure and team ownership.

---
