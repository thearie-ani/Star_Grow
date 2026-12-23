# Project Structure

This is the current project layout. Source CSVs are stored under `datasets/`; the large Sephora review chunks remain local and are ignored by Git.

```text
Star_Grow/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI endpoints and source-path discovery
│   │   ├── schemas/responses.py     # API response models
│   │   └── services/
│   │       ├── analysis.py          # Product-level statistical methods
│   │       └── reviews.py           # Chunked review summaries
│   ├── tests/test_analysis.py       # Backend unit tests
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── index.html                  # Shared navigation and script loading
│   └── src/
│       ├── app/main.js             # Routes, shared state and page integration
│       ├── components/ui.js        # Shared editorial components
│       ├── charts/svg.js           # Shared chart primitives
│       ├── services/api.js         # Browser API client
│       ├── styles/app.css          # Design tokens and responsive styles
│       ├── types/api.d.ts          # API shape reference
│       └── pages/
│           ├── home.js
│           ├── datasets/datasets.js
│           ├── ingredients/ingredients.js
│           ├── ratings/ratings.js
│           ├── statistics/statistics.js
│           └── findings/findings.js
├── datasets/
│   ├── global_cosmetics/
│   │   ├── cosmetics.csv
│   │   └── data_dictionary.csv
│   ├── raw/sephora/
│   │   ├── product_info.csv
│   │   └── reviews_*.csv           # Local-only, Git-ignored review chunks
│   └── processed/                  # Generated outputs, Git-ignored
├── docs/LECTURER_WALKTHROUGH.md
├── notebooks/GLOW_GROW_FULL_ANALYSIS.ipynb
├── README.md
├── PROJECT_FLOW.md
├── PROJECT_STRUCTURE.md
└── TEAM_TASKS.md
```

## Data paths

The backend prefers the organized paths under `datasets/` and falls back to the original root paths for older checkouts. It does not modify source CSVs. Product queries return paginated skincare records; review files are streamed on the backend and never sent as raw rows to the browser. The six primary navigation areas are Home, Products, Ingredients, Compare, Insights, and About & Methodology.

## Page and shared-code ownership

- The shared shell and routes live in `frontend/index.html` and `frontend/src/app/main.js`.
- Product search and detail views live in `frontend/src/pages/products/`; comparison lives in `frontend/src/pages/compare/`.
- Ingredient summaries and search live in `frontend/src/pages/ingredients/`; background and methods live in `frontend/src/pages/about/`.
- Statistical result and review views remain in `frontend/src/pages/statistics/`, with catalogue distributions in `frontend/src/pages/ratings/`.
- The shared app shell loads those page modules and connects their routes; page modules use shared API response shapes and design tokens.
