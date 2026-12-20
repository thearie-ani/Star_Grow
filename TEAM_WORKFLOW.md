# Team Workflow

## Team ownership

| Member | Branch | Work folders | Deliverable |
|---|---|---|---|
| Member 1 — you, project lead and UI designer | `feature/statistical-analysis` | `frontend/src/styles/`, `layouts/`, `components/`, `app/`, `pages/home/`, analytics pages and `backend/` | Visual identity and shared UI, Home page, data/statistical core, integration, final quality and demo |
| Member 2 | `feature/dataset-explorer` | `frontend/src/pages/datasets/` | Small Dataset Explorer page using Member 1’s shared UI and API contract |
| Member 3 | `feature/documentation-qa` | `docs/` | Data dictionary, lecturer user guide and basic QA notes |

Member 1 owns the UI design. Member 2 and Member 3 have small, independent tasks; neither is expected to design the site, implement statistical methods or work on backend internals. See `docs/PROJECT_STRUCTURE.md` and `docs/tasks/` for detailed checklists.

Shared routing, navigation, API contracts, types, dependencies and root config are owned/coordinated by Member 1. Prefer small commits that touch the assigned area only.

## Branch workflow

Branches were created locally from the same project setup commit. Because GitHub was unavailable during setup, first publish `main` from the project lead’s checkout:

```bash
git switch main
git push -u origin main
```

The original local feature branches were renamed to match the corrected work split. Publish them once:

```bash
git push -u origin feature/statistical-analysis
git push -u origin feature/dataset-explorer
git push -u origin feature/documentation-qa
```

After publication, each teammate clones and switches to their branch:

```bash
git clone https://github.com/thearie-ani/Star_Grow.git
cd Star_Grow
git fetch origin
git switch --track origin/feature/dataset-explorer
```

Member 3 should switch to `origin/feature/documentation-qa`. Member 1 works on `feature/statistical-analysis`. Do not create a second branch with the same name.

## Commit and push

```bash
git status
git add <only-your-owned-files>
git commit -m "Describe the task completed"
git push
```

Review `git status` before adding anything. Do not use `git add .` when it might include local data, generated output or another member’s changes. Never force-add ignored Sephora review chunks.

## Pull requests and integration

Open a pull request from your feature branch into `main`. Include what changed, screenshots for UI work, how you checked it and any known issue. Request review from Member 1; do not push feature work directly to `main`. Member 1 reviews/integrates changes and keeps the combined lecturer demo stable.

Suggested order: Member 1 defines the visual system, shared shell and API contract; Member 2 builds the Dataset Explorer with those contracts; Member 3 prepares data documentation and QA notes; Member 1 integrates and completes analytics/demo QA.

## Update your branch and resolve conflicts

```bash
git fetch origin
git switch feature/<your-branch>
git merge origin/main
```

For conflicts, edit the file and remove all `<<<<<<<`, `=======`, and `>>>>>>>` markers while keeping the correct contributions. Ask the owner when a conflict is in their file. Review changes, run relevant checks, commit and push.

## Data handling

Large review CSV chunks are local-only and ignored by Git. Keep authorized source copies under `sephora/`; do not publish or force-add them. Dataset sizes in the course report are estimates until verified. Record cleaning choices and never present invented values as findings.

## Setup boundary

This checkout currently has documentation and folder placeholders only, no runnable app or dependencies. The Antigravity prompt is at `docs/ANTIGRAVITY_PROMPT.md`. Add implementation and run instructions incrementally; do not claim branches are on GitHub until the push succeeds.
