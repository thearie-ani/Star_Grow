# Project Structure

This is the complete MVP folder map. The existing dataset folders are part of the project and remain at the repository root; do not move or rename them.

```text
Star_Grow/
├── frontend/
│   ├── src/
│   │   ├── app/                         # route setup; Member 1
│   │   ├── layouts/                     # shared navigation/shell; Member 1
│   │   ├── components/                  # shared UI; Member 1
│   │   ├── styles/                      # UI tokens/global styles; Member 1
│   │   ├── services/                    # API client; Member 1
│   │   ├── types/                       # shared API types; Member 1
│   │   ├── charts/                      # shared chart primitives; Member 1
│   │   └── pages/
│   │       ├── home/                    # Member 1
│   │       ├── datasets/                # Member 2
│   │       ├── ingredients/             # Member 2
│   │       ├── ratings/                 # Member 3
│   │       ├── statistics/              # Member 3
│   │       └── findings/                # Member 3
│   └── tests/                           # Member 1 owns project testing
├── backend/
│   ├── app/
│   │   ├── api/routes/                  # endpoints; Member 1
│   │   ├── core/                        # configuration; Member 1
│   │   ├── schemas/                     # API response/request shapes; Member 1
│   │   ├── data/                        # loading/cleaning; Member 1
│   │   ├── services/                    # dataset/analysis services; Member 1
│   │   └── statistics/                  # course methods; Member 1
│   └── tests/                           # Member 1 owns project testing
├── global_cosmetics/                    # Open Beauty Facts source data
│   ├── cosmetics.csv
│   └── data_dictionary.csv
├── sephora/                             # Kaggle source data
│   ├── product_info.csv
│   └── reviews_*.csv                    # large local-only chunks; Git-ignored
├── datasets/
│   └── processed/                       # reproducible generated outputs; Git-ignored
├── README.md                            # project introduction and quick links
├── PROJECT_FLOW.md                      # build sequence, rules and demo journey
├── PROJECT_STRUCTURE.md                 # folder map and ownership
└── TEAM_TASKS.md                        # work checklists and Git workflow
```

## Ownership boundary

Member 1 owns shared UI/backend and testing. Member 2 owns only `pages/datasets/`, `pages/ingredients/` and the relevant data descriptions in their task. Member 3 owns only `pages/ratings/`, `pages/statistics/`, `pages/findings/` and their task deliverables. Members 2 and 3 should not edit shared layout, global styles, API types, backend or each other's pages. Coordinate any needed shared component with Member 1.

The provided Sephora review files total about 530 MB and some exceed GitHub's 100 MB file limit. They remain under `sephora/` locally and are excluded from Git. The Global Cosmetics files and Sephora product file remain in their existing root folders. The backend reads these locations; teammates should not duplicate or relocate data.
