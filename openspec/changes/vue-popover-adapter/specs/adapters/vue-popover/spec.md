## Purpose

Provide a typed Vue 3 composition of the existing non-modal Popover while preserving application-owned state, native trigger semantics, and framework-neutral behavior.

## ADDED Requirements

### Requirement: Controlled public interface

`@shlz/vue` SHALL export `ShlzPopover`, `PopoverProps`, `PopoverPlacement`, `PopoverTriggerAttrs`, and `PopoverHandle`. `PopoverProps` SHALL require boolean `modelValue`, accept `onUpdate:modelValue`, optional `placement`, `offset`, `disabled`, `arrow`, `panelId`, and `triggerAttrs`, and accept native panel attributes. The default placement SHALL be `bottom`, the default offset SHALL be 8, and the twelve supported placements SHALL be the four sides with start, center, and end alignments. Invalid runtime placement or negative/non-finite offset SHALL use those defaults. The default trigger slot SHALL receive `{ expanded }`; the default panel slot SHALL receive `{ close }`. The handle SHALL expose the current native trigger and panel elements without exposing the controller.

#### Scenario: Packed type checking

- **WHEN** a packed consumer imports the public types and supplies each supported placement, panel attributes, native trigger attributes, scoped slots, and a model update listener
- **THEN** TypeScript accepts the usage and exposes button and panel elements through `PopoverHandle`

#### Scenario: Reject owned or unsupported inputs

- **WHEN** a packed consumer supplies a missing model, a non-boolean model, an unsupported placement, or attempts to override controller-owned trigger type, expanded state, controls association, or marker attributes through `triggerAttrs`
- **THEN** the public types reject the usage

#### Scenario: Reactive inputs and content

- **WHEN** the parent changes `modelValue`, placement, offset, disabled state, trigger content, panel attributes, or panel content
- **THEN** the same trigger and panel reflect the current supported contract, open panels reposition after layout changes, and prop synchronization emits no synthetic model edit

### Requirement: Native non-modal composition

The adapter SHALL render one native `button type="button"` and one associated Popover panel. It SHALL own the trigger's `aria-expanded`, `aria-controls`, Popover marker, placement, offset, and disabled state; merge the remaining supported `triggerAttrs` onto the button; apply fallthrough attributes to the panel; and preserve consumer-owned panel semantics. The adapter SHALL not imply a dialog role, move focus on open, trap focus, teleport the panel, or relocate it in the document.

#### Scenario: Consumer supplies semantics and content

- **WHEN** a consumer renders meaningful trigger content and panel controls with an optional role, accessible name, header/body helpers, arrow, and close control
- **THEN** the native button controls that panel, panel content keeps its native semantics and document order, and the arrow is decorative

#### Scenario: Disabled trigger

- **WHEN** the native trigger is disabled and the consumer activates it by pointer or keyboard
- **THEN** the panel remains closed and no model update is emitted

### Requirement: Application-owned open state

The parent SHALL own open state through `modelValue`. Native trigger activation, Escape, outside pointer dismissal, a descendant `data-shlz-popover-close` control, and the panel slot `close` command SHALL emit `update:modelValue` exactly once when they request a changed state. The adapter SHALL reconcile the DOM with the resulting prop and SHALL restore trigger focus for Escape and explicit close, but not for outside pointer dismissal. Opening SHALL leave focus on the trigger.

#### Scenario: Open and accept

- **WHEN** the closed trigger is activated and the parent accepts the emitted `true`
- **THEN** the panel opens, positions from the trigger, leaves focus unchanged, and exposes expanded state through the trigger slot and native attribute

#### Scenario: Parent rejects a request

- **WHEN** an interaction requests a changed state but the parent leaves `modelValue` unchanged
- **THEN** the adapter restores the DOM to the parent-owned state without an event loop or duplicate update

#### Scenario: Dismiss through each supported path

- **WHEN** an open panel is dismissed by Escape, outside pointer, a marked close control, or the scoped `close` command
- **THEN** one `false` update is emitted, the accepted state closes the panel, and focus restoration follows the dismissal policy

#### Scenario: Multiple Popovers

- **WHEN** multiple Vue Popovers are open and Escape is pressed repeatedly
- **THEN** only the most recently active open panel requests closure first and earlier open panels retain independent parent-owned state

### Requirement: Positioning and visual contract

The open adapter SHALL preserve the existing Popover surface and arrow classes and use the framework-neutral positioning contract for preferred placement, offset, flip, shift, scrolling anchors, resize/layout updates, and final `data-placement`. It SHALL not create new visual values or reinterpret Tooltip as a Popover variant.

#### Scenario: Placement matrix and collision

- **WHEN** each preferred side/alignment is opened, including near a viewport edge and inside a scrolling container
- **THEN** the surface uses the source-backed paint and dimensions, remains within the clipping boundary, follows its trigger, and reports the final placement for the arrow

#### Scenario: Fluid interactive content

- **WHEN** the consumer opts into the existing fluid body helper and reactively changes long interactive content in a narrow viewport
- **THEN** the panel remains usable, repositions without remounting, and does not change the default 236 by 90 source shell contract

### Requirement: Server-safe lifecycle

The adapter SHALL import and render without browser globals, produce stable trigger-to-panel association during server rendering and hydration, attach browser behavior only after mount, and destroy all controller, positioning, dismissal, and observation work on unmount. An explicit `panelId` SHALL be preserved; otherwise the adapter SHALL generate a hydration-stable identifier.

#### Scenario: Closed and open hydration

- **WHEN** matching closed or open props are server-rendered and hydrated
- **THEN** the native trigger and panel nodes are retained without hydration warnings, association remains stable, and the mounted controller reconciles to the declared state

#### Scenario: Repeated mount and unmount

- **WHEN** the consumer repeatedly mounts, opens, closes, and unmounts the adapter
- **THEN** later pointer, keyboard, resize, scroll, and layout activity reaches no destroyed instance and remounting produces exactly one active interaction path
