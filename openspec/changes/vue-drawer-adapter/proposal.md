## Why

GitHub #92 V27 needs a Vue 3 Drawer whose parent owns visibility without turning native drawer focus, dismissal and teardown into a second framework-specific dialog implementation.

## What Changes

- Add typed `ShlzDrawer`, reusing the existing structured Drawer and its controller, with a named dialog, scoped body and footer, controlled `v-model`, cancel and close notifications.
- Demonstrate a hydrated application-owned form decision and stress fixture; prove native focus, dismissal, model reconciliation, SSR, lifecycle, package and component evidence.
- Remove Modal/Drawer implementation duplication through private shared Vue dialog lifecycle, fixture, test, and oracle infrastructure while preserving each component's public contract and separate evidence identity.
- Correct Drawer-only manual geometry evidence from a real browser state walk rather than inherited Modal measurements.
- Exclude alternate Drawer placements, non-modal mode, cross-overlay coordination, public API changes, reduced evidence, Sonar exclusions, new CSS, publication, and application migrations.

## Capabilities

### New Capabilities

- `adapters/vue-drawer`: Controlled Vue composition of the native structured Drawer.

### Modified Capabilities

## Impact

Additive to the private Vue package and its private test infrastructure, Vue consumer, documentation, tests and occurrence inventory. Modal implementation and evidence infrastructure may be refactored only to share contract-preserving private seams. No change to exported Modal or Drawer contracts, native HTML/PHP usage, core dependencies, behavior, styles or read-only sources.
