## Why

GitHub #92 V28 needs a Vue composition for semantic, scrollable tables. The current native Table contract already supplies all presentation; Vue applications need a stable shell for their own keyed rows, not another data model.

## What Changes

- Add a typed `ShlzTable` with a required caption, named header and default body row slots, native table attributes and a table handle.
- Demonstrate a hydrated application-owned list, empty and overflowing content. Verify keyboard scrolling, row updates, teardown and exact cell presentation.
- Keep framework-neutral styles, other adapters, source assets and data ownership unchanged. No data grid, publishing or Nuxt integration.

## Capabilities

### New Capabilities

- `adapters/vue-table`: Vue composition of the native Table contract.

### Modified Capabilities

## Impact

Additive private `@shlz/vue` export, consumer, focused tests and component audit integration. No new dependencies or changes for HTML/PHP consumers.
