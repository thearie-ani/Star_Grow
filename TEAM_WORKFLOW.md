# Team Workflow

## Team ownership

| Member | Branch | Work folders | Deliverable |
|---|---|---|---|
| Member 1 — project lead | `feature/statistical-analysis` | `backend/`; `frontend/src/pages/ingredients/`, `ratings/`, `statistics/`, `findings/`; coordinates shared shell/API | Data/statistical core, analysis pages, integration, quality and demo |
| Member 2 | `feature/home-page` | `frontend/src/pages/home/` | Beginner-friendly, responsive project overview |
| Member 3 | `feature/dataset-documentation` | `frontend/src/pages/datasets/`; `docs/` | Dataset Explorer, dictionary, user guide and basic QA |

Member 2 and Member 3 have small, independent tasks and do not own statistical programming. Member 1 owns analytics and integration, not visual design. See `docs/PROJECT_STRUCTURE.md` and `docs/tasks/` for completion checklists.

Shared routing, navigation, API contracts, types, dependencies and root config must be coordinated with Member 1 before edits. Prefer small commits that touch the assigned area only.

## Branch workflow

Branches were created locally from the same initial `main` commit. Because GitHub was unavailable at setup, first publish the shared `main` branch from the project lead’s checkout:

```bash
git switch main
git push -u origin main
```

Then publish each feature branch once:

```bash
git push -u origin feature/statistical-analysis
git push -u origin feature/home-page
git push -u origin feature/dataset-documentation
```

After publication, teammates clone and switch to their branch:

```bash
git clone https://github.com/thearie-ani/Star_Grow.git
cd Star_Grow
git fetch origin
git switch --track origin/feature/home-page
```

Replace the branch name with your assigned branch. Do not create a second branch with the same name.

## Commit and push

```bash
git status
git add <only-your-owned-files>
git commit -m "Describe the task completed"
git push
```

Review `git status` before adding anything. Do not use `git add .` when it might include local data, generated output or another member’s changes. Review and never force-add the ignored Sephora review chunks.

## Pull requests and integration

Open a pull request from your feature branch into `main`. Include what changed, screenshots for UI work, how you checked it and any known issue. Request review from Member 1; do not push directly to `main` for feature work. Merge only after review. Member 1 integrates the shared contracts and validates the combined lecturer demo.

Suggested order: Member 1 defines the shared shell/API contract; Member 2 and Member 3 build independently; merge their PRs after the contract is stable; Member 1 completes analytics integration and demo QA.

## Update your branch and resolve conflicts

```bash
git fetch origin
git switch feature/<your-branch>
git merge origin/main
```

For conflicts, edit the file and remove all `<<<<<<<`, `=======`, and `>>>>>>>` markers while keeping the correct contributions. Ask the owner when a conflict is in their file. Then review changes, run relevant checks, commit and push.

## Data handling

The large review CSV chunks are local-only and ignored by Git. Keep authorized source copies under `sephora/`; do not publish or force-add them. Dataset sizes in the course report are estimates until verified. Record cleaning choices and never present invented values as findings.

## Setup boundary

This checkout currently has documentation and folder placeholders only, no runnable app or dependencies. The Antigravity prompt is at `docs/ANTIGRAVITY_PROMPT.md`. Add implementation and run instructions incrementally; do not claim branches are on GitHub until the push succeeds.
