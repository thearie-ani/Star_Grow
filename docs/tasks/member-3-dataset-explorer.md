# Member 3 — Dataset Explorer and Project Notes

**Branch:** `feature/dataset-documentation`

**Task size:** small; no statistical programming or backend internals.

## Folder ownership

- `frontend/src/pages/datasets/` — Dataset Explorer page and page-specific presentation.
- `docs/` — data dictionary, source notes, short lecturer/user guide and QA notes.
- Do not edit the Home page, shared routing/navigation or backend without coordinating with the owners.

## Finish checklist

- [ ] Verify actual dataset headers, dimensions and available files; label expected report sizes as unverified until checked.
- [ ] Document source links, access/license notes, variable names and plain-language meanings in `docs/DATA_DICTIONARY.md`.
- [ ] Build a Dataset Explorer view for Global Cosmetics and Sephora with metadata, a small preview, missingness and data-quality notes.
- [ ] Use the API contract agreed with Member 1. Never load all review rows in the browser.
- [ ] Include clear loading, empty and error states. Do not invent preview records or data-quality values.
- [ ] Write short lecturer demo/user instructions in `docs/demo/README.md`.
- [ ] Check links/navigation and report responsive or visible UI issues with steps to reproduce.
- [ ] Submit a PR with screenshots and a concise verification note.

## Done when

Users can tell what each dataset contains, what the available fields mean, and what data-quality limits affect interpretation. The page stays useful if review chunks are unavailable.
