## Why

GitHub #92 V24 needs a decision before implementing a Select adapter. The existing controller mutates the selected DOM and emits two native events, while a controlled Vue parent may replace options or refuse the proposed selection.

## What Changes

- Specify the value, option identity, missing-value policy and single update channel for this integration.
- Prove the decision with a test-only Vue mount and the existing SelectController in the Vue Playwright suite. Exercise parent updates, option replacement and user interaction without duplicate emissions.

## Capabilities

### New Capabilities

- `adapters/vue-select-integration`: a reproducible integration probe, not an exported component.

### Modified Capabilities

None. V04 supplies the controlled string convention; the existing behavior package supplies selection and native events.

## Impact

Only planning and focused evidence change. No package, consumer, core, dependency, design-source or audit status change. A stale selection or feedback loop would invalidate the proposed seam. V25 owns implementation, form semantics, keyboard, accessibility, lifecycle, SSR/hydration and the component gate. No migration or release.
