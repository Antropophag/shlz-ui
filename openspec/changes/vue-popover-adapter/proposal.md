## Why

Issue #92 V22 needs a Vue 3 Popover that preserves the verified framework-agnostic surface and behavior instead of making each Vue consumer reproduce controller wiring, controlled state synchronization, SSR markup, and teardown.

## What Changes

- Add a typed `ShlzPopover` with controlled `v-model`, a native button trigger slot, a free-content panel slot, the twelve existing preferred placements, non-negative offset, optional source-backed arrow, panel attributes, and an exposed trigger/panel handle.
- Reuse `PopoverController` for positioning, collision handling, dismissal, focus restoration, and lifecycle; add a backward-compatible controller state notification seam so Vue does not duplicate those behaviors.
- Add packed type/SSR coverage and a hydrated Vue consumer covering reactive ownership, native activation, dismissal reasons, positioning, content updates, repeated mount/unmount, accessibility, visual fidelity, and narrow/edge stress.
- Reconcile the Vue and core Popover occurrence/audit evidence without changing the existing HTML/JS contract.
- Exclude modal behavior, focus trapping or automatic focus entry, portals/teleports, nested-tree coordination, tooltip semantics, application commands, publication, and a Nuxt-specific integration.

## Capabilities

### New Capabilities

- `adapters/vue-popover`: Controlled Vue composition of the existing non-modal Popover contract.

### Modified Capabilities

## Impact

This is additive to the private `@shlz/vue` package and adds its first dependency on `@shlz/behaviors`. A small compatible extension to `PopoverController` reports expanded-state transitions to the adapter; existing constructors, enhancement, plain HTML/PHP consumers, CSS, placements, and dismissal semantics remain valid. Implementation will touch the Vue package, the behavior package, the Vue consumer/tests, and Popover/Vue audit documentation. `Popover.svg` remains read-only and authoritative for appearance.
