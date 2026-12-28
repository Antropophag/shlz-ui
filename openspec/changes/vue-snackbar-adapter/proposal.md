## Why

GitHub #92 V30 needs local Vue feedback for reversible operations without inferring a clock from static frames.

## What Changes

- Add a controlled Snackbar with a consumer-owned frame and native controls.
- Verify SSR, hydration, accessible interaction and source fidelity in the Vue consumer.

## Capabilities

### New Capabilities

- `adapters/vue-snackbar`: local controlled Snackbar.

### Modified Capabilities

None.

## Impact

Optional Vue entry, private feedback rendering, consumer, tests and audit evidence only.

- Include the shared Snackbar action focus-visible contrast correction and both consumer regressions.
