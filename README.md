# Glow & Grow

**Discovering Skincare Trends with Data** — a statistics course MVP by team `hallo_mate`.

Glow & Grow is an educational analytics dashboard for skincare product ingredients, categories, ratings and prices. It is not a shopping or medical advice application.

## Research questions

1. What are the most common ingredients in skincare products?
2. Do customer ratings differ between skincare product categories?
3. Is product price related to customer ratings?

The planned methods cover Lectures 1–8: descriptive statistics, EDA, probability/distributions, hypothesis testing, ANOVA, chi-square, correlation/regression and time series only when the real data supports it.

## Project state

The repository has the folder structure, real dataset folders and team plan. Application source code and dependency manifests have not been implemented yet. See [PROJECT_FLOW.md](PROJECT_FLOW.md), [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) and [TEAM_TASKS.md](TEAM_TASKS.md).

## The two datasets

- `global_cosmetics/` contains `cosmetics.csv` and `data_dictionary.csv` from Global Cosmetics / Open Beauty Facts.
- `sephora/` contains `product_info.csv` and five `reviews_*.csv` chunks from the Sephora products/reviews dataset.

Keep these folders and raw files in place. Expected row counts in the course report are not verified; inspect actual files and document cleaning before presenting counts or results. Large Sephora review chunks are Git-ignored because they total about 530 MB and some exceed GitHub's 100 MB file limit. Keep them locally in `sephora/`; process them on the backend and never send the full review data to the browser.

## Visual and technical direction

Use an elegant botanical/editorial style: warm ivory, soft sage, forest green, dusty rose, warm beige and charcoal, with serif headings and readable sans-serif body text. Planned stack: React/TypeScript/Vite/Tailwind/Recharts/Lucide and Python/FastAPI/Pandas/NumPy/SciPy/Statsmodels.

## Git

Work is integrated through `dev`; `main` remains stable. Feature PRs target `dev`. Member work ownership and branch commands are in [TEAM_TASKS.md](TEAM_TASKS.md).
