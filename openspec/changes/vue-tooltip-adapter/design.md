## Context

`shlz-design-source/raw/svg/Tooltip.svg` is authoritative for the eight 100×37 dark surfaces, radius, padding, typography, and caret geometry. `docs/components/tooltip.md`, `packages/styles/components/tooltip.css`, and `packages/behaviors/src/tooltip.ts` already define and verify the repository decisions for non-interactive semantics, timing, placement, description linkage, active Escape ownership, positioning observation, and teardown. The Vue package is an optional adapter and currently has no overlay adapter.

## Goals / Non-Goals

**Goals:** Keep the Vue module deep by hiding stable ID generation, sibling surface markup, controller attachment, reactive synchronization, and cleanup behind one small interface while leaving the trigger and description content application-owned.

**Non-Goals:** No replacement controller, directive, controlled-open model, imperative open/close interface, teleport or global overlay manager, rich/interactive tooltip content, touch-only activation, arbitrary HTML content, new visual values, Vue in core packages, Nuxt integration, or registry publication.

## Decisions

### Public interface

Export `ShlzTooltip` and `TooltipProps`. The props are:

- `content: string` (required, nonblank);
- `placement?: TooltipPlacement` with the twelve placements supported by the core floating seam, default `top`;
- `openDelay?: number`, `closeDelay?: number`, and `offset?: number`, each finite and non-negative with defaults `400`, `100`, and `8`;
- `multiline?: boolean`, default `false`.

The required default slot supplies exactly one trigger vnode. The adapter clones that vnode to add its controller data attributes while retaining consumer props, listeners, content, element type, and component composition. It emits no application events and exposes no imperative handle. This is shallower for callers than a scoped slot of trigger bindings, and safer than a wrapper element that could alter layout or native semantics. The implementation must detect a missing, fragmented, text-only, or multi-root slot in development and must not silently attach behavior to the wrong node.

### DOM and identifier contract

Render the cloned trigger and tooltip surface as fragment siblings. The surface is a `span` with a Vue-stable ID, `class="shlz-tooltip"`, `role="tooltip"`, `data-shlz-tooltip`, and `hidden`; it contains the text plus one `aria-hidden` arrow span. `multiline` adds `shlz-tooltip--multiline`. Vue's 3.5 ID facility supplies deterministic per-application SSR/hydration IDs; callers do not own or override the linkage ID.

The adapter owns `data-shlz-tooltip-trigger`, placement, timing, and offset attributes on the cloned trigger. A consumer's other `aria-describedby` IDs remain consumer-owned and are merged by the controller only while visible. Existing trigger attributes and listeners otherwise remain unchanged.

### Controller lifecycle and reactive updates

Import the public Tooltip controller from `@shlz/behaviors`; do not copy it or import internal floating helpers. Create the controller only after mount, after resolving the actual trigger element adjacent to the surface. Destroy it before unmount. If a render changes the trigger root identity incompatibly, destroy and bind a new controller.

The core controller reads placement, timing, and offset from trigger data attributes, so Vue updates those inputs in place. When content, placement, offset, or multiline changes while open, schedule `updatePosition()` after DOM update. Delay-only changes need no rebind and affect the next scheduled transition. Keep the hidden state controller-owned after hydration; Vue must not overwrite an open surface to hidden during unrelated reactive renders.

### Evidence and ownership

Start with a symmetric packed contract oracle that rejects the immutable baseline and accepts the candidate. Verify public declarations, packed installation, and server render before implementation. Extend the existing Vue consumer with one realistic control whose tooltip text and placement can change and whose subtree can mount/unmount. Create a separate Vue Tooltip audit manifest and stable audit IDs; update the shared inventory/guard without promoting the existing Tooltip manifest or another Vue component.

Browser coverage must prove hydration node identity, no warnings, focus and hover delay, pre-existing `aria-describedby` preservation, Escape and reopen, content/placement/offset updates while open, long multiline and narrow-edge positioning, repeated mount/unmount, no duplicate behavior, and coexistence of two instances for active Escape ownership. Focused visual evidence reads the real open state's source-backed surface, typography, radius, padding, arrow, and viewport geometry. Existing plain-HTML Tooltip tests remain regression evidence for the framework-neutral seam.

## Risks / Trade-offs

- **[Risk] A slotted Vue component may not resolve to one native root or may consume adapter attributes.** → Validate one effective element, cover both native and existing SHLZ Vue triggers, document the single-root/attribute-forwarding requirement, and fail closed rather than binding a neighboring node.
- **[Risk] Vue patches `hidden` or description attributes after the controller mutates them.** → Make controller-owned visibility/linkage absent from reactive render inputs after hydration and test unrelated prop updates while open.
- **[Risk] Timers or document/position observers survive unmount.** → Always call `destroy()` and prove pending-open, open, and repeated-remount teardown with discriminating browser evidence.
- **[Risk] Stable IDs diverge across SSR requests or hydration.** → Use Vue's request-local stable ID mechanism and test independent server renders plus matching hydration.
- **[Risk] Flexible slot content could turn Tooltip into Popover.** → Accept text through the `content` prop only and explicitly reject interactive tooltip content.
