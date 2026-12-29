## Context

Documents.svg has 467×102 dashed surfaces at y=1103.5 and 1286.5. Reuse shared responsive CSS and File Row for empty, populated, drag, disabled, focus and error states; stress long names and wrapping labels.

## Decisions

Promote V40 probe to a typed controller bridge. Parent supplies stable id, label and sprite URL. Native multiple picker is transient, not form state. App owns actual Files and rejection. No backend.

## Risks

Duplicate enhancement or retained FileList breaks ownership: mount locally, snapshot synchronously and test teardown and hydration identity.
