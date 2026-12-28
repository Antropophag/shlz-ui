## Why

GitHub #92 V26 needs a Vue 3 Modal whose parent owns visibility without turning native modal focus, dismissal and teardown into a second framework-specific dialog implementation.

## What Changes

- Add typed `ShlzModal`, reusing the existing structured Modal and its controller, with a named dialog, scoped body and footer, controlled `v-model`, cancel and close notifications.
- Demonstrate a hydrated application-owned form decision and stress fixture; prove native focus, dismissal, model reconciliation, SSR, lifecycle, package and component evidence.
- Exclude Drawer, overlay coordination, new CSS, compact status presets, publication, and application migrations.

## Capabilities

### New Capabilities

- `adapters/vue-modal`: Controlled Vue composition of the native structured Modal.

### Modified Capabilities

## Impact

Additive to the private Vue package, Vue consumer, documentation, tests and occurrence inventory. No change to native HTML/PHP usage, core dependencies, behavior, styles or read-only sources.
