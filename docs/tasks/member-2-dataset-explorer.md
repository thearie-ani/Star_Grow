# Member 2 — Dataset Explorer Page

**Branch:** `feature/dataset-explorer`

**Task size:** small; no statistics or backend programming.

## Folder ownership

- `frontend/src/pages/datasets/` — Dataset Explorer page and page-specific components.
- Use Member 1’s shared shell, design tokens and API contract. Do not change the overall visual identity, shared navigation or backend.

## Finish checklist

- [ ] Show both dataset names and sources, actual verified dimensions when available, key variables and plain-language descriptions.
- [ ] Provide a small preview and data quality/missingness summary from the agreed API.
- [ ] Clearly label report row counts as estimates until Member 1 verifies them.
- [ ] Do not load all Sephora review rows into the browser and do not invent preview data or quality values.
- [ ] Include loading, empty and error states and work if large review files are unavailable.
- [ ] Follow Member 1’s supplied UI tokens and shared components so the page matches the application.
- [ ] Check mobile/tablet layout and navigation; send Member 1 screenshots and any bugs.
- [ ] Submit a focused pull request with a short verification note.

## Done when

A lecturer can quickly understand the datasets and their limitations, preview a small sample and navigate back to the MVP without broken states.
