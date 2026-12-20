# Glow & Grow

**Discovering Skincare Trends with Data** — a statistics course project exploring skincare ingredients, product categories, prices and customer ratings.

## Project status

This repository is initialized for a three-person team. It currently contains source datasets and project documentation; the application and analysis pipeline are the next implementation phase. No statistical results have been calculated yet.

## Research questions

1. What ingredients appear most often in the Global Cosmetics dataset?
2. Do customer ratings differ between Sephora product categories?
3. Is product price associated with customer rating?

The project report also proposes supporting analyses for the eight course lectures. Apply them only when the supplied columns and data quality support them. Do not invent results or dates. Findings describe these public datasets and should not be generalized to Cambodian customers.

## Data present

- `global_cosmetics/cosmetics.csv` and `global_cosmetics/data_dictionary.csv`
- `sephora/product_info.csv`
- Five `sephora/reviews_*.csv` files are expected locally but are excluded from Git because together they are about 530 MB and some exceed GitHub's 100 MB file limit.

Expected row counts in the course report are estimates, not verified counts. Check the actual files and document cleaning decisions before reporting final counts. See [DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) for the current inventory and transfer instructions.

## Team workflow

See [TEAM_WORKFLOW.md](TEAM_WORKFLOW.md), and the member-specific checklists:

- [Project lead: data, statistics and integration](docs/tasks/member-1-statistics.md)
- [Member 2: home page and visual identity](docs/tasks/member-2-home.md)
- [Member 3: dataset explorer, documentation and QA](docs/tasks/member-3-dataset-explorer.md)

Everyone works on their own feature branch from `main` and submits a pull request. Branches created locally in this checkout are not automatically published to GitHub.

## Proposed application stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Recharts and Lucide
- Backend: Python, FastAPI, Pandas, NumPy, SciPy and Statsmodels
- Data: CSV files; large review data is aggregated on the backend and is never loaded wholesale by the browser

This is the agreed starting direction, not an implemented app yet. Keep each member’s changes within their assigned files, and coordinate shared layout/API contracts in pull requests.

## Planned project layout

```text
frontend/                 React application
backend/app/              API, data processing and statistical methods
datasets/                 optional future processed outputs; do not commit raw review chunks
docs/                     data dictionary, methods and task checklists
global_cosmetics/         supplied Global Cosmetics CSVs
sephora/                  supplied Sephora product data; review chunks local-only
```

## Local data setup

Keep the five original review CSV chunks in `sephora/` with their existing names. If they are absent in another checkout, obtain them from the original authorized source or a trusted team transfer and verify the files before analysis. Do not commit them or upload reviewer-identifying data to public services.

## Run instructions

There is no runnable application yet. Once the frontend and backend are implemented, their exact install and run commands will be added here. Until then, use the task guides and keep the repository focused on initialization and parallel work setup.

## Sources and limitations

Dataset sources and licensing checks must be recorded in the data source log before publication. Open Beauty Facts is crowd-sourced; review data is self-selected; association does not establish causation. See the supplied project report for the full research plan and limitations.
