## Context

`Drawer.svg` contains one standalone 420×900 surface with four rounded corners and zero variants. Its source header is 64px, inline inset 24px, close control 32px and footer 72px. Right attachment, zero right-edge radii and modal behavior are repository decisions. The existing responsive CSS preserves the source width on desktop and fits the viewport below 420px; arbitrary slot content scrolls in the body. Non-modal and alternate-edge placements are not established (`docs/components/drawer.md`). Native semantics, focus and conservative backdrop behavior are repository decisions (ADR 0007).

## Goals / Non-Goals

Deliver V27 as one adapter over the established controller with one application owner. Do not bind a second trigger, add a focus trap, portal, nested dialog manager, status API, global enhancement, new design values or Drawer behavior.

## Decisions

- Required `modelValue` and nonblank `title`; `useId` or stable explicit id associates the heading. Optional `closeLabel` adds a named close control. Default and footer slots receive `close(value?)`. `backdropClose` is opt-in. Preserve ordinary dialog attributes and listeners but reserve opening, native semantics, naming and controller markers. Expose a readonly nullable dialog reference for inspection, not another imperative visibility API.
- Always render closed for SSR. The browser-only `DrawerController` opens after mount and owns native interaction, form completion and focus restoration. The parent opens from a focused launcher without `data-shlz-drawer-trigger`. Native cancel is forwarded synchronously, including prevention. A completed close notifies with its return value, requesting false only for a still-open model. Parent changes do not echo.
- Native close events arrive asynchronously. Do not start a later cycle while cleanup of the prior open is pending. Reconcile after the close notification and Vue's update tick, including when a parent rejects without rendering. Destroy before DOM removal and ignore queued work after disposal. Test a rapid close/reopen and a non-reconciling mutant.
- Modal and Drawer SHALL use one private Vue dialog lifecycle implementation parameterized by their existing controller and component-specific rendering metadata. Shared consumer fixtures, Playwright contracts, and lifecycle oracle infrastructure SHALL retain explicit Modal and Drawer identities, component-specific selectors, and independently reportable evidence. This private refactor SHALL NOT add exports, weaken assertions, suppress duplication analysis, or make one component's evidence stand in for the other.
- Manual Drawer evidence SHALL be recorded from a real Drawer browser walk. Geometry and interaction notes SHALL describe the observed Drawer state rather than copying Modal measurements.

## Risks / Trade-offs

A rejected completed close necessarily re-enters the top layer; veto Escape with `preventDefault()` to avoid that transition. Native drawer support is required. Long body copy scrolls locally at narrow widths; heading and footer are for short labels. A shared private seam can accidentally blur component identity, so component-specific selectors, names, fixtures, tests, oracle labels, and evidence remain explicit. Untrusted raw HTML, direct native open mutations, concurrent drawers and global enhancement of Vue-owned markup are unsupported.

## Migration Plan

Opt in through the package export only. Removing the Vue usage needs no migration of framework-neutral consumers.
