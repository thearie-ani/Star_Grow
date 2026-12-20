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
│   │   │   ├── home/            # Member 2
│   │   │   ├── datasets/        # Member 3
│   │   │   ├── ingredients/     # Member 1 integration
│   │   │   ├── ratings/         # Member 1 integration
│   │   │   ├── statistics/      # Member 1 integration
│   │   │   └── findings/        # Member 1 integration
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
├── global_cosmetics/            # supplied source files
├── sephora/                     # product file; large review chunks local-only
├── datasets/processed/          # generated, reproducible outputs; ignored by Git
├── docs/
│   ├── tasks/                   # member checklists
│   ├── demo/                    # final lecturer walkthrough
│   ├── DATA_DICTIONARY.md
│   ├── STATISTICAL_METHODS.md
│   └── ANTIGRAVITY_PROMPT.md
├── README.md
└── TEAM_WORKFLOW.md
```

## Ownership and boundaries

| Area | Owner | Notes |
|---|---|---|
| `backend/`, `frontend/src/pages/ingredients`, `ratings`, `statistics`, `findings` | Member 1 | Own data, methods, API, integration and final quality control; do not own visual design |
| `frontend/src/pages/home` | Member 2 | Home content and page-specific styling only; use the shared design direction |
| `frontend/src/pages/datasets`, `docs/` | Member 3 | Dataset Explorer content, data dictionary and lecturer user guide |
| `frontend/src/app`, `layouts`, shared components, dependencies and shared types | Member 1 coordinates | Agree interface before changes; avoid simultaneous edits |
| Root setup files | Member 1 coordinates | Changes to dependencies/configuration are proposed in a focused PR |

Member 2 and Member 3 have bounded, beginner-friendly deliverables. They should not need to write statistics or modify backend internals. Member 1 should publish the agreed page/API interface before teammates wire pages to dynamic data; until then, teammates can prepare page structure and clearly labeled states without inventing results.

## MVP page sequence

1. Home / Overview: purpose, research questions, datasets and navigation.
2. Dataset Explorer: sources, verified metadata, sample rows and quality notes.
3. Ingredient Insights: ingredient frequencies and ingredient-count/category summaries from Global Cosmetics.
4. Rating & Price: Sephora ratings, category comparisons and price association.
5. Statistical Lab: lecture methods, assumptions, results and plain-language explanations.
6. Research Findings: answers supported by computed results, limitations and next steps.

The interface must show a truthful unavailable/empty state when a file or analysis is not supported. It must not display demo values as findings.
