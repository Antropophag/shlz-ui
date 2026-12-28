## Context

`Popover.svg` is the appearance authority: twelve 236×90 white surfaces cover four sides by three arrow alignments, with 12px corners, a 40px header region, white triangular arrows, and two shadow layers. The raw source does not establish trigger, dismissal, focus, or positioning behavior. Those repository decisions already live in `docs/components/popover.md`, `packages/styles/components/popover.css`, and `PopoverController`: native button association, twelve preferred placements, offset/flip/shift/auto-update, latest-open Escape ownership, outside dismissal, explicit close, focus restoration, idempotent enhancement, and teardown.

`@shlz/vue` is server-safe and currently has no dependency on `@shlz/behaviors`. Existing field adapters use controlled models, stable Vue IDs, native elements, fallthrough-attribute ownership, and DOM-only handles. No Vue Popover occurrence exists at baseline. The implementation crosses the Vue and behavior modules, so the interface and lifecycle seam must be explicit.

## Goals / Non-Goals

**Goals:** Keep one behavioral implementation behind a small Vue interface; preserve parent-owned state, native button and panel semantics, stable SSR/hydration, reactive placement/content, and complete teardown; prove the new Vue occurrence independently without weakening the existing Popover gate.

**Non-Goals:** A generic renderless/as-child primitive, modal or tooltip semantics, automatic focus entry/trapping, teleport/portal ownership, nested floating-tree coordination, application commands, new design values, or a framework-specific replacement for the core controller.

## Decisions

### Reuse the controller through a notification seam

Add an optional backward-compatible `PopoverController` option that reports actual expanded-state transitions. The Vue adapter suppresses notifications while reconciling a prop, and turns interaction-originated transitions into one model update. After Vue's tick it reconciles the controller back to the unchanged prop if the parent rejects the request. This keeps placement, dismissal, active-Escape ordering, and cleanup local to the behavior module.

Alternatives rejected: duplicating controller internals in Vue would split behavior ownership; observing `aria-expanded` with `MutationObserver` would make a public state contract depend on incidental DOM mutation; a new cross-framework state engine is unjustified for one adapter.

### Render the native trigger and panel

`ShlzPopover` owns one `button type="button"` and one sibling panel. `triggerAttrs` carries allowable native button attributes/listeners while excluding type, disabled, association, expanded state, and controller markers. Fallthrough attributes target the panel, including class/style/data/ARIA/role. The trigger slot receives `expanded`; the panel slot receives a `close` command. The optional arrow defaults on and uses the existing class. Consumers may use the existing header/body helpers but the adapter does not force the source example's content composition.

Alternatives rejected: cloning an arbitrary trigger vnode cannot reliably obtain a native button from adapters or third-party modules; wrapping an arbitrary trigger breaks the controller's native-button contract; duplicating every Button visual prop creates a shallow coupled interface. A native trigger keeps semantics and lets consumers style it through `triggerAttrs.class`.

### Use a required controlled model

`modelValue` is required and is the sole durable state. User/controller transitions emit `update:modelValue`; prop-driven synchronization is silent. If the parent declines an update, a next-tick reconciliation restores the declared state. This matches existing Vue adapter ownership and makes reset, conditional rendering, and external commands deterministic.

An uncontrolled `defaultOpen` mode is rejected because it creates two ownership paths and complicates SSR and consumer synchronization. A separate reason event is omitted: native trigger listeners plus application state cover commands, while the adapter contract only needs the resulting boolean.

### Keep the interface finite and explicit

Public types are `PopoverPlacement` (the twelve existing values), `PopoverTriggerAttrs` (native button attributes minus owned keys), `PopoverProps`, and `PopoverHandle` with native `trigger` and `panel`. Defaults are placement `bottom`, offset 8, and arrow enabled. Runtime inputs bypassing types fall back to the core defaults. `disabled` is adapter-owned. `panelId` is optional; Vue `useId` provides the default association.

The closed finite set `vue-popover.placement` contains: `top`, `top-start`, `top-end`, `right`, `right-start`, `right-end`, `bottom`, `bottom-start`, `bottom-end`, `left`, `left-start`, and `left-end`. It requires packed type evidence and executable browser placement evidence.

### Preserve SSR nodes and defer behavior

Server rendering derives `hidden`, `aria-expanded`, IDs, placement, offset, and content only from props. No controller is constructed until mount. Hydration retains the button and panel for both initial states; mount attaches the controller and silently reconciles it to `modelValue`. `beforeUnmount` destroys the controller, and remount creates one fresh owner. The first open positioning update is browser-only.

### Evidence and ownership matrix

- Source integrity: raw `Popover.svg` remains unchanged; source facts are compared through existing generation/integrity checks.
- Structural and packed contract: exports/declarations, package dependency closure, positive and negative TypeScript fixtures, server-safe import, server render, and stable association.
- Runtime: accepted/rejected model updates, native click/Enter/Space, reactive props/content, all dismissal paths, multiple-open Escape ordering, open/closed hydration, and repeated mount/unmount.
- Accessibility: native button, expanded/controls association, disabled behavior, no automatic role/trap, natural document order, and focus restoration policy.
- Focused visual/positioning: source surface, arrow, final placement, edge flip/shift, scrolling anchor, real trigger focus, and content resize.
- Consumer/stress: one application-owned Vue flow plus narrow, long, interactive, and conditional lifecycle scenarios.
- Census: inventory Vue roots separately, update `vue-popover` evidence and link it from the existing Popover manifest without treating either as proof of the other.

## Risks / Trade-offs

- [The current controller has no transition callback] → add only an optional notification option and retain all current constructor/enhancement behavior in regression tests.
- [Controlled state can race with controller DOM mutation] → suppress prop-originated callbacks, emit once for interactions, then reconcile after Vue scheduling; test accepted and rejected requests.
- [Initially open SSR markup cannot be positioned server-side] → preserve visible semantic markup and node identity, then position after mount; document that coordinates are browser-owned.
- [Panel fallthrough listeners and trigger listeners have different targets] → make the split explicit: fallthrough attributes target the panel, `triggerAttrs` targets the button.
- [A native owned trigger is less composition-flexible than as-child] → prefer the proven semantic seam; consumers style the button or put visual content inside the trigger slot.
- [Adding `@shlz/behaviors` changes packed dependency closure] → declare it as a workspace dependency and verify a packed consumer outside the workspace; Vue remains absent from core dependencies.

## Migration Plan

Additive only: implement the compatible controller option first, then add the Vue export, consumer, tests, and audit evidence. Existing HTML/JS consumers require no changes. Rollback removes the Vue export/dependency and optional callback while leaving the established core contract intact.
