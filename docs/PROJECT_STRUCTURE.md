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
│   │   │   ├── datasets/        # Member 2: bounded explorer page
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
│   ├── qa-notes.md              # Member 3
│   └── ANTIGRAVITY_PROMPT.md
├── README.md
└── TEAM_WORKFLOW.md
```

## Ownership and boundaries

| Area | Owner | Notes |
|---|---|---|
| `backend/`, all page visual direction, `frontend/src/pages/home`, `ingredients`, `ratings`, `statistics`, `findings` | Member 1 | Own design system, shared UI, data, methods, API, integration and final quality control |
| `frontend/src/pages/datasets` | Member 2 | Build the small Dataset Explorer page using Member 1's shared visual system and API contract |
| `docs/` (data dictionary, demo guide and QA notes) | Member 3 | Data documentation, lecturer user guide and basic QA notes |
| `frontend/src/app`, `layouts`, shared components, dependencies and shared types | Member 1 | Own and coordinate shared app foundation |
| Root setup files | Member 1 coordinates | Changes to dependencies/configuration are proposed in a focused PR |

Member 2 and Member 3 have bounded, beginner-friendly deliverables. They should not need to create the visual identity, write statistics or modify backend internals. Member 1 owns the visual identity and should publish the design tokens and page/API interface before Member 2 wires the Dataset Explorer to dynamic data; until then, Member 2 can prepare page structure and clearly labeled states without inventing results.

## MVP page sequence

1. Home / Overview: purpose, research questions, datasets and navigation.
2. Dataset Explorer: sources, verified metadata, sample rows and quality notes.
3. Ingredient Insights: ingredient frequencies and ingredient-count/category summaries from Global Cosmetics.
4. Rating & Price: Sephora ratings, category comparisons and price association.
5. Statistical Lab: lecture methods, assumptions, results and plain-language explanations.
6. Research Findings: answers supported by computed results, limitations and next steps.

The interface must show a truthful unavailable/empty state when a file or analysis is not supported. It must not display demo values as findings.
