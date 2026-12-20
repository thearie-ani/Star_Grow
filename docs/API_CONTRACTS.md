# API and Frontend Contracts

Member 1 owns this document and confirms the final response shapes before Members 2 and 3 connect their pages. This is a planning contract, not implemented API code. Record any changes here first so page branches can stay independent.

## Dataset location and IDs

Use the existing repository folders as the canonical raw data locations:

- `global_cosmetics/` — Open Beauty Facts product records and supplied dictionary.
- `sephora/` — Sephora product file and local review CSV chunks.

Do not move or rename the raw files to make the app work. The backend should resolve paths from configuration/repository root. It must display a clear unavailable status if an expected file is absent. Raw inputs stay unchanged; any cleaned output is reproducible and written under ignored `datasets/processed/`.

Stable dataset IDs: `global_cosmetics`, `sephora_products`, `sephora_reviews`.

## Planned endpoints

| Endpoint | Owner/consumer | Purpose |
|---|---|---|
| `GET /api/datasets` | Member 1 backend; Members 2 and 3 | Sources, file availability, verified dimensions, variable names and whether counts are verified |
| `GET /api/datasets/{dataset_id}/preview?limit=20` | Member 1 backend; Member 2 Dataset Explorer | Small paginated preview, capped on the backend; never return all reviews |
| `GET /api/datasets/{dataset_id}/quality` | Member 1 backend; Member 2 Dataset Explorer | Missing-value and duplicate summaries plus documented cleaning status |
| `GET /api/ingredients/summary` | Member 1 backend; Member 2 Ingredient Insights | Ingredient frequencies, product categories and ingredient-count summaries from supported Global Cosmetics fields |
| `GET /api/ratings/summary?category={category}` | Member 1 backend; Member 3 Rating & Price | Rating/price summaries and category-level values with sample sizes |
| `GET /api/statistics` | Member 1 backend; Member 3 Statistical Lab and Findings | Supported methods, hypotheses, estimates, p-values, intervals/effect sizes, assumptions and limitations |

## Response rules

- Return JSON with stable names, typed numeric values where available and explicit null/unavailable states.
- Dataset summaries include `id`, `name`, `source`, `available`, `row_count`, `column_count`, `counts_verified`, `columns` and an explanatory `message` when unavailable.
- Preview responses include `dataset_id`, `columns`, `rows`, `limit`, `offset` and `total_rows` only when known/verified.
- Quality responses include a row count if known, per-column missing counts/percentages, duplicate counts and notes describing the inspected file and cleaning stage.
- Analysis responses include the research question/method, variables, unit of analysis, sample size, result values, assumptions/checks, plain-language interpretation and limitations. Do not return placeholder numerical findings.
- Missing or unsupported data must use an explicit unavailable state and reason. It must not be silently converted to zero.
- The browser must never receive the full review CSV or an unbounded response.

## Frontend ownership

Member 1 implements endpoints and shared types/client. Member 2 consumes dataset, preview, quality and ingredients endpoints only. Member 3 consumes ratings and statistics endpoints only. Page-local components stay inside each member's assigned page folders. Shared charts, navigation and design tokens remain Member 1-owned; request a shared component through a PR rather than editing those files concurrently.
