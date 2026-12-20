# Glow & Grow

**Discovering Skincare Trends with Data** — a statistics course MVP by team `hallo_mate`.

Glow & Grow is an educational skincare analytics dashboard. It helps users explore ingredient patterns, product categories, customer ratings and prices, and understand the course statistics behind the findings. It is not a skincare shop or medical advice tool.

## Research questions

1. What are the most common ingredients in skincare products?
2. Do customer ratings differ between skincare product categories?
3. Is product price related to customer ratings?

Planned methods cover Lectures 1–8: descriptive statistics, EDA, probability/distributions, hypothesis testing, ANOVA, chi-square, correlation/regression and time series when supported by actual date data.

## Current setup status

The repository has its team documentation, data inventory, folder structure and branches. **Application source code has not been implemented yet.** The next step is to build the MVP in small pieces following `docs/PROJECT_STRUCTURE.md` and the task guides.

## Repository map

See [Project Structure](docs/PROJECT_STRUCTURE.md) for the full file ownership map. Main areas:

- `frontend/` — React/TypeScript user interface (structure prepared; no app code yet).
- `backend/` — FastAPI data and statistics services (structure prepared; no app code yet).
- `global_cosmetics/` — supplied Open Beauty Facts dataset and dictionary.
- `sephora/` — product data; review chunks are local-only because of size.
- `docs/` — methods, task checklists, data dictionary, demo outline and Antigravity prompt.

## Data and accuracy

The report’s dataset sizes are expected values, not verified counts. Inspect the actual CSVs and document cleaning before displaying final dimensions or results. Global Cosmetics is crowd-sourced, reviews are self-selected, and these data do not represent Cambodian consumers. Association does not prove causation.

The five Sephora review chunks in this checkout total about 530 MB and are intentionally ignored by Git; some exceed GitHub’s 100 MB file limit. Keep authorized copies under `sephora/` locally. Never force-add the files. Backend processing must aggregate data without sending the full review set to the browser.

## Team

- Member 1 / project lead: visual design system, Home page, backend, real data, statistics and integration — `feature/statistical-analysis`.
- Member 2: bounded Dataset Explorer page task — `feature/dataset-explorer`.
- Member 3: data dictionary, lecturer guide and basic QA — `feature/documentation-qa`.

Read [TEAM_WORKFLOW.md](TEAM_WORKFLOW.md) before starting and use the exact file ownership checklists in `docs/tasks/`.

## Start working

The feature branches exist locally in the project lead’s checkout. GitHub was unreachable during initialization, so remote publication must happen when connectivity is available. After `main` is pushed, each teammate should clone the repository and check out their existing remote branch, as described in `TEAM_WORKFLOW.md`.

There are no install/run commands yet because app code and dependency manifests have not been created. Add those commands here when the implementation is complete enough to run.

## Build prompt

The ready-to-use Antigravity brief is in [docs/ANTIGRAVITY_PROMPT.md](docs/ANTIGRAVITY_PROMPT.md). It describes the MVP scope, visual direction, technical stack, data/statistical rules and out-of-scope future features.
