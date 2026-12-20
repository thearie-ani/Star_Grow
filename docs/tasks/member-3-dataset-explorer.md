# Member 3 — Dataset Explorer, Documentation and QA

**Branch:** `feature/dataset-documentation`

## Own

- Dataset Explorer page/component and its page-specific styles under `frontend/src/pages/`.
- Dataset documentation under `docs/` and a concise lecturer user guide.
- Navigation and responsive QA reports for existing pages.

## Finish

- [ ] Create a concise data dictionary from the actual headers and verified meanings.
- [ ] Document source, file availability, verified dimensions, variable names and cleaning caveats.
- [ ] Build a Dataset Explorer for both datasets with source/summary, variable list, sample preview, missingness and data quality notes.
- [ ] Use backend-provided previews/metadata; never fetch the entire review dataset into the browser.
- [ ] Add clear loading, empty and error states and basic filters only where supported.
- [ ] Explain that expected row counts in the report are unverified until measured.
- [ ] Write a short lecturer demo/user guide with navigation steps and data caveats.
- [ ] Check navigation, broken layouts, responsive behavior and obvious console/API errors; report bugs with steps to reproduce.
- [ ] Add screenshots and verification notes to your pull request.

## Done when

The reader can identify both datasets, understand the fields and quality limits, preview a small sample, and follow a short guide without seeing unsupported or fabricated information.

## Coordinate

Confirm the metadata/preview API contract with Member 1 before wiring data. Avoid editing the shared navigation or Member 2’s Home page without agreement.
