## Why

GitHub #92 V23 needs an optional Vue command menu. Applications should change actions without managing DOM listeners, focus bookkeeping or a selection model.

## What Changes

- Add a typed, SSR-safe `ShlzDropdownMenu` over the existing Dropdown controller and styles.
- Demonstrate application-owned commands in the Vue consumer and verify reactive focus, lifecycle, package types and browser fidelity.

## Capabilities

### New Capabilities

- `adapters/vue-dropdown-menu`: Vue command menu with native keyboard behavior and reactive items.

### Modified Capabilities

None.

## Impact

Private `@shlz/vue`, `apps/vue-consumer`, focused tests, documentation and audit evidence only. No shared package behavior, design-source, release, Select, other epic rows or merge changes.
