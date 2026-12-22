# Project Structure

This is the implemented MVP folder map. The existing dataset folders are part of the project and remain at the repository root; do not move or rename them.

```text
Star_Grow/
├── frontend/
│   ├── index.html                       # navigation shell and static entry point
│   └── src/
│       ├── app/main.js                  # hash routes, page rendering and interaction state
│       ├── components/ui.js             # shared UI helpers
│       ├── charts/svg.js                # shared SVG chart primitives
│       ├── services/api.js              # browser API client
│       ├── styles/app.css               # design tokens, layout and responsive styles
│       ├── types/api.d.ts               # API shape reference
│       └── pages/
│           ├── home.js                  # Home page
│           └── research.js              # Dataset Explorer, Ingredient Insights,
│                                        # Rating & Price, Statistical Lab and Findings
├── backend/
│   ├── app/
│   │   ├── main.py                      # FastAPI endpoints and static frontend hosting
│   │   ├── schemas/responses.py         # dataset and quality response models
│   │   └── services/
│   │       ├── analysis.py              # product-level statistical methods
│   │       └── reviews.py               # chunked review aggregation
│   ├── tests/test_analysis.py           # automated backend checks
│   ├── requirements.txt
│   └── run.py                           # local server command
├── global_cosmetics/                    # Open Beauty Facts source data
│   ├── cosmetics.csv
│   └── data_dictionary.csv
├── sephora/                             # Kaggle source data
│   ├── product_info.csv
│   └── reviews_*.csv                    # large local-only chunks; Git-ignored
├── datasets/
│   └── processed/                       # reproducible generated outputs; Git-ignored
├── README.md                            # project introduction, run instructions and API summary
├── PROJECT_FLOW.md                      # build sequence, rules and demo journey
├── PROJECT_STRUCTURE.md                 # folder map and ownership
└── TEAM_TASKS.md                        # work checklists and Git workflow
```

## Ownership boundary

Member 1 owns shared UI/backend and testing. The current integrated MVP keeps the five non-home views together in `frontend/src/pages/research.js`. Member 2's planned ownership is Dataset Explorer and Ingredient Insights; Member 3's is Rating & Price, Statistical Lab and Findings. If those workstreams are split into separate modules later, preserve the shared layout, API types and backend ownership boundaries in `TEAM_TASKS.md`.

The provided Sephora review files total about 530 MB and some exceed GitHub's 100 MB file limit. They remain under `sephora/` locally and are excluded from Git. The Global Cosmetics files and Sephora product file remain in their existing root folders. The backend reads these locations; teammates should not duplicate or relocate data.
