## Why

GitHub #92 V36 needs a decision before implementing V37: the native Calendar Grid controller writes disclosure DOM and emits even for programmatic writes, but Vue must render the same initial state on the server and retain parent control after hydration.

## What Changes

- Specify the ownership and SSR boundary for row and cell disclosure in an app-authored Calendar Grid.
- Exercise that boundary in a test-only Vue host against the existing controller. No adapter, package exports, product consumer, styling or component completion claim.

## Capabilities

### New Capabilities

- `adapters/vue-calendar-grid-integration`: controlled disclosure requests, deterministic server markup and browser controller lifetime.

### Modified Capabilities

None.

## Impact

Only the OpenSpec change, execution receipts, focused Vue tests and necessary repository census accounting. V37 owns adapter implementation and its independent component gate. Date Picker and the separate calendar date model are not dependencies.
