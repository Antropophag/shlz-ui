## Context

`Drawer.svg` contains a 572×196 structured white surface and four 416/417×165 compact examples with 16px corners. Only the structured composition is exposed here. Its source header is 56px, inline inset 24px, close control 32px and footer 60px. The existing responsive CSS, not a fixed gallery height, governs arbitrary slot content. The compact examples are appearance evidence, not an established public workflow/status API (`docs/components/drawer.md`). Native semantics, focus and conservative backdrop behavior are repository decisions (ADR 0007).

## Goals / Non-Goals

Deliver V26 as one adapter over the established controller with one application owner. Do not bind a second trigger, add a focus trap, portal, nested dialog manager, status API, global enhancement, new design values or Drawer behavior.

## Decisions

- Required `modelValue` and nonblank `title`; `useId` or stable explicit id associates the heading. Optional `closeLabel` adds a named close control. Default and footer slots receive `close(value?)`. `backdropClose` is opt-in. Preserve ordinary dialog attributes and listeners but reserve opening, native semantics, naming and controller markers. Expose a readonly nullable dialog reference for inspection, not another imperative visibility API.
- Always render closed for SSR. The browser-only `DrawerController` opens after mount and owns native interaction, form completion and focus restoration. The parent opens from a focused launcher without `data-shlz-drawer-trigger`. Native cancel is forwarded synchronously, including prevention. A completed close notifies with its return value, requesting false only for a still-open model. Parent changes do not echo.
- Native close events arrive asynchronously. Do not start a later cycle while cleanup of the prior open is pending. Reconcile after the close notification and Vue's update tick, including when a parent rejects without rendering. Destroy before DOM removal and ignore queued work after disposal. Test a rapid close/reopen and a non-reconciling mutant.

## Risks / Trade-offs

A rejected completed close necessarily re-enters the top layer; veto Escape with `preventDefault()` to avoid that transition. Native drawer support is required. Long body copy scrolls locally at 320px; heading and footer are for short labels. Untrusted raw HTML, direct native open mutations, concurrent drawers and global enhancement of Vue-owned markup are unsupported.

## Migration Plan

Opt in through the package export only. Removing the Vue usage needs no migration of framework-neutral consumers.
