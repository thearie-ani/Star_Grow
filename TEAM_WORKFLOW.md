# Team Workflow

## Stable and integration branches

- `main` is the stable, lecturer-demo-ready branch.
- `dev` is the shared integration branch for current MVP work.
- Each member works on their own feature branch from `dev` and opens a pull request **into `dev`**.
- Do not push feature work directly to `dev` or `main`. Member 1 reviews and integrates PRs. Move `dev` into `main` only when the combined milestone is reviewed and demo-ready.

## Balanced work ownership

| Member | Branch | Owned folders | What to deliver |
|---|---|---|---|
| Member 1 — you, project lead and UI designer | `feature/statistical-analysis` | shared UI/app folders, Home, `backend/`, shared API and methods docs | Design system, shell/Home, data pipeline, statistical API, analysis integration and demo quality |
| Member 2 | `feature/dataset-explorer` | `frontend/src/pages/datasets/`, `frontend/src/pages/ingredients/`, `docs/DATA_DICTIONARY.md` | Dataset Explorer, Ingredient Insights and verified data dictionary |
| Member 3 | `feature/ratings-lab-findings` | `frontend/src/pages/ratings/`, `statistics/`, `findings/`, `docs/demo/`, `docs/qa-notes.md` | Rating & Price, Statistical Lab, Research Findings, demo journey and responsive/navigation QA |

The two teammate assignments each cover a connected group of screens with a documentation/QA deliverable. Neither teammate implements backend calculations. Member 1 owns the visual system and gives both page groups stable design, route and API contracts before integration.

## First-time setup for each member

The feature branches start from the `dev` setup branch. After Member 1 publishes the updated branches, each teammate clones and checks out their assigned branch:

```bash
git clone https://github.com/thearie-ani/Star_Grow.git
cd Star_Grow
git fetch origin
git switch --track origin/feature/dataset-explorer
```

Member 3 uses `origin/feature/ratings-lab-findings`. Member 1 uses `origin/feature/statistical-analysis`. Do not create a second branch with the same name.

If a teammate already has a local checkout on the prior `feature/documentation-qa` branch, save any uncommitted work, then switch to the new branch after fetching. The old branch is retired after confirming it contains no unique work.

## Daily workflow

```bash
git status
git switch feature/<your-branch>
git fetch origin
git merge origin/dev
```

Work only in your owned folders. Before sharing:

```bash
git status
git add <only-your-owned-files>
git commit -m "Describe the completed task"
git push -u origin feature/<your-branch>
```

Avoid `git add .` when it could include local datasets, generated files or another member’s work. Never force-add ignored large review files.

## Pull request and integration

Create a PR from your feature branch **into `dev`**. Include goal, owned files changed, screenshots for UI work, how you checked it, and known gaps. Request Member 1’s review. Keep each PR focused on one member’s workstream. After merge, Member 1 checks combined navigation/data behavior and eventually promotes a stable `dev` milestone to `main`.

## Resolve conflicts

Update from `dev` before your PR. If Git reports a conflict, resolve it only when you understand the file; otherwise ask its owner. Remove all conflict markers, review the resolved diff, run relevant checks, commit and push. Avoid conflicts by respecting the folder ownership table and not changing shared shell, API types or dependencies without coordinating with Member 1.

## Data folder policy

`global_cosmetics/` and `sephora/` are the canonical locations for the supplied datasets. Do not move or rename the raw files. Member 2 documents and uses both folders for Dataset Explorer and ingredient work; Member 1 owns backend loading and preprocessing; Member 3 consumes only API summaries for ratings/statistics/findings. Raw inputs remain unchanged. Large Sephora review chunks are ignored by Git and stay local; never force-add them.

## Current boundary

This setup contains folder placeholders and planning documentation only; there is not yet a runnable app. Member 1 should land the UI/API contract baseline in `dev` first. Then all feature branches can build against the same documented interfaces without editing the same files.
