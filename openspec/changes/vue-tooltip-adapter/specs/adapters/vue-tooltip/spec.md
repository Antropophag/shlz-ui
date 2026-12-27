## Purpose

Provide a Vue 3 composition that adds the existing accessible Tooltip behavior to one consumer-owned trigger without moving that behavior into the framework adapter.

## ADDED Requirements

### Requirement: Typed trigger and description composition

`@shlz/vue` SHALL export `ShlzTooltip` with a required nonblank string `content`, an exactly-one-child default trigger slot, optional `placement` (`top`, `top-start`, `top-end`, `right`, `right-start`, `right-end`, `bottom`, `bottom-start`, `bottom-end`, `left`, `left-start`, or `left-end`), non-negative `openDelay`, `closeDelay`, and `offset`, and a boolean `multiline`. Defaults SHALL be top, 400 ms, 100 ms, 8 px, and single-line respectively. The adapter SHALL preserve the trigger's element type, content, attributes, listeners, and native semantics while rendering a sibling, non-focusable `role="tooltip"` surface with one decorative arrow. The tooltip text SHALL remain application-owned and SHALL contain no interactive controls.

#### Scenario: Packed type checking

- **WHEN** a caller supplies an unsupported placement, negative delay or offset, non-string content, missing trigger, or multiple trigger children
- **THEN** the packed public interface rejects statically representable misuse and development runtime validation warns for invalid slot shape or blank content

#### Scenario: Render supported defaults

- **WHEN** a caller renders one native or single-root SHLZ Vue trigger and nonblank content without optional props
- **THEN** the trigger keeps its semantics and listeners, and a hidden source-styled top tooltip exists with the default timing and offset contract

#### Scenario: Render configured content

- **WHEN** the caller selects any supported placement, non-negative timing and offset, or multiline content
- **THEN** the corresponding controller inputs and wrapping style update without replacing the trigger or creating an interactive tooltip surface

### Requirement: Framework-neutral interaction ownership

The adapter SHALL delegate interaction and positioning to the existing framework-neutral Tooltip controller. Focus or pointer hover SHALL open after the configured delay, leave or blur SHALL close after the configured delay when neither trigger nor surface retains pointer/focus ownership, and Escape SHALL close the currently active tooltip. The description relationship SHALL include pre-existing trigger description IDs while open and remove only the Tooltip-owned ID when closed.

#### Scenario: Keyboard lifecycle

- **WHEN** keyboard focus opens the tooltip, the user presses Escape, and then focuses the trigger again
- **THEN** the surface opens with one Tooltip-owned description reference, closes immediately on Escape, and can reopen without duplicated references or handlers

#### Scenario: Pointer gap bridge

- **WHEN** pointer hover opens the tooltip and the pointer crosses from trigger to tooltip surface
- **THEN** the pending close is cancelled without making the surface focusable or interactive

#### Scenario: Reactive controller inputs

- **WHEN** content, placement, timing, offset, or multiline changes while mounted, including placement, offset, or content while open
- **THEN** the current surface reflects the new values and an open surface is repositioned without emitting application events or replacing the trigger

### Requirement: SSR-safe and leak-free lifecycle

The adapter SHALL import and server-render without browser globals, render a stable hidden surface and linkage identifier, attach exactly one controller after hydration, and destroy it before unmount or before replacing an incompatible trigger root. Repeated mount and unmount SHALL leave no Tooltip-owned description, timers, positioning observers, active-Escape ownership, or document listeners.

#### Scenario: Matching hydration

- **WHEN** server markup hydrates with matching props and trigger content
- **THEN** the existing trigger and tooltip surface nodes are retained without hydration warnings and behavior attaches only in the browser

#### Scenario: Unmount while active

- **WHEN** an open or pending tooltip unmounts and another tooltip subsequently handles focus or Escape
- **THEN** the removed instance has no visible surface, description reference, pending callback, observer, or active ownership and the remaining tooltip behaves once

### Requirement: Component-specific evidence

The Vue Tooltip occurrence SHALL be independently classified and verified without changing the completion status of the framework-neutral Tooltip or another Vue adapter.

#### Scenario: Completion gate

- **WHEN** the adapter is evaluated for delivery
- **THEN** packed types/build, SSR/hydration, real focus and hover, Escape, reactive updates, teardown/remount, accessibility, focused source-backed visual state, narrow/long-content stress, occurrence guard, plain HTML regression, and one Vue consumer composition are recorded with exact observed counts and unresolved limitations
