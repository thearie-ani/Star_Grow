# Team Workflow

## Team and file ownership

| Member | Branch | Main ownership | Deliverable |
|---|---|---|---|
| Member 1 / project lead | `feature/statistical-analysis` | `backend/`, analytics integration, shared API contracts, final integration | Data pipeline, statistical methods and connected analytics |
| Member 2 | `feature/home-page` | `frontend/src/pages/Home*` and home-only styles/components | Responsive overview page using the agreed design system |
| Member 3 | `feature/dataset-documentation` | `docs/`, Dataset Explorer page/component | Data dictionary, dataset explorer and QA/user guide |

Avoid editing another member’s owned files. Discuss changes to shared navigation, app routing, dependencies or API types before editing them. Each feature branch starts from `main`; integrate through pull requests into `main`.

## Branch commands

After the project lead publishes the initialized `main` branch to the configured GitHub repository, each member runs:

```bash
git clone https://github.com/thearie-ani/Star_Grow.git
cd Star_Grow
git switch main
git pull origin main
git switch -c feature/<your-task>
git push -u origin feature/<your-task>
```

Use the exact branch name from the table above. If the branch already exists remotely, use `git switch --track origin/feature/<your-task>` instead of creating it again.

## Commit and push

```bash
git status
git add <your-owned-files>
git commit -m "Describe the completed task"
git push -u origin feature/<your-task>
```

Do not use `git add .` if it could include local datasets, generated files or another member’s work. Review `git status` before committing.

## Pull request

Open a pull request from your feature branch into `main`. Include the goal, files changed, screenshots for UI work, how you verified it, and any remaining issues. Request review from the project lead. Do not merge directly into `main`.

## Keep a branch current

Before opening or updating a pull request:

```bash
git fetch origin
git switch feature/<your-task>
git merge origin/main
```

Resolve conflicts only in files you understand. Open each conflicted file, preserve both valid contributions, remove conflict markers, then run `git status` and the relevant checks. Commit the resolution and push. Ask the owners to resolve conflicts in their files rather than guessing.

## Local data policy

The large Sephora review chunks are intentionally ignored by Git. Keep them in `sephora/` locally; never force-add them. Their source, license and transfer method must be verified and documented. Never upload raw reviewer data to a public location.

## Current repository state

The initial setup is local. GitHub was unreachable while this workspace was initialized, so the project lead must push `main` and the three feature branches when network access is available. The setup does not claim any remote branch or pull request already exists.

## Suggested integration order

1. Merge the shared foundation and data/statistics contracts from Member 1.
2. Merge the Home page from Member 2.
3. Merge the Dataset Explorer and documentation from Member 3.
4. Project lead checks the combined app and updates the demo guide.
