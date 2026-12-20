# Project Structure and File Ownership

This is the agreed structure for the course MVP. Folders are prepared as placeholders only: application source code, package manifests and statistical implementations have not been added yet.

```text
Star_Grow/
├── frontend/
│   ├── src/
│   │   ├── app/                 # app entry, route definitions
│   │   ├── layouts/             # shared shell and navigation
│   │   ├── components/          # shared buttons, cards, states
│   │   ├── pages/
│   │   │   ├── home/            # Member 1: UI design and overview
│   │   │   ├── datasets/        # Member 2
│   │   │   ├── ingredients/     # Member 2
│   │   │   ├── ratings/         # Member 3
│   │   │   ├── statistics/      # Member 3
│   │   │   └── findings/        # Member 3
│   │   ├── charts/              # reusable chart views
│   │   ├── services/            # API client, agreed with backend
│   │   ├── types/               # shared frontend response types
│   │   └── styles/              # tokens and global styling
│   └── tests/                   # frontend checks
├── backend/
│   ├── app/
│   │   ├── api/routes/          # HTTP endpoints
│   │   ├── core/                # settings and shared configuration
│   │   ├── schemas/             # validated request/response shapes
│   │   ├── services/            # dataset loading and analysis orchestration
│   │   ├── data/                # data access and preprocessing
│   │   └── statistics/          # reusable course methods
│   └── tests/                   # backend checks
├── global_cosmetics/            # canonical supplied source folder; keep raw files here
├── sephora/                     # canonical supplied source folder; keep raw files here
├── datasets/processed/          # generated, reproducible outputs; ignored by Git
├── docs/
│   ├── tasks/                   # member checklists
│   ├── demo/                    # final lecturer walkthrough
│   ├── API_CONTRACTS.md          # Member 1 defines before integration
│   ├── DATA_DICTIONARY.md        # Member 2 owns
│   ├── STATISTICAL_METHODS.md
│   ├── qa-notes.md              # Member 3
│   └── ANTIGRAVITY_PROMPT.md
├── README.md
└── TEAM_WORKFLOW.md
```

## Ownership and boundaries

| Area | Owner | Notes |
|---|---|---|
| `backend/`, `frontend/src/styles`, `layouts`, `components`, `app`, `pages/home`, shared types/services and charts | Member 1 | Own visual system, Home/shared UI, data, methods, API contracts, integration and final quality control |
| `frontend/src/pages/datasets`, `frontend/src/pages/ingredients`, `docs/DATA_DICTIONARY.md` | Member 2 | Dataset Explorer, Ingredient Insights and data documentation |
| `frontend/src/pages/ratings`, `statistics`, `findings`, `docs/demo`, `docs/qa-notes.md` | Member 3 | Rating/Price, Statistical Lab, Findings, demo guide and responsive/navigation QA |
| `frontend/src/app`, `layouts`, shared components, dependencies and shared types | Member 1 | Own and coordinate shared app foundation |
| Root setup files | Member 1 coordinates | Changes to dependencies/configuration are proposed in a focused PR |

Each member owns distinct page folders to avoid overlapping edits. Member 1 supplies the visual tokens, route map and API contract first. Members 2 and 3 build their connected page groups independently against those contracts and do not modify backend calculations. Both have substantive, bounded work suitable for parallel development.

## MVP page sequence

1. Home / Overview: purpose, research questions, datasets and navigation.
2. Dataset Explorer: sources, verified metadata, sample rows and quality notes.
3. Ingredient Insights: ingredient frequencies and ingredient-count/category summaries from Global Cosmetics.
4. Rating & Price: Sephora ratings, category comparisons and price association.
5. Statistical Lab: lecture methods, assumptions, results and plain-language explanations.
6. Research Findings: answers supported by computed results, limitations and next steps.

The interface must show a truthful unavailable/empty state when a file or analysis is not supported. It must not display demo values as findings.
