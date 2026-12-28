## ADDED Requirements

### Requirement: Typed native Drawer composition

The optional Vue package SHALL export `ShlzDrawer`, `DrawerProps`, `DrawerSlots` and `DrawerHandle`. Required `modelValue: boolean` and `title: string` SHALL drive a named structured native dialog with a direct surface, heading, body, optional named `closeLabel` button, and optional footer. Default and footer slots SHALL receive `close(value?: string)`. The instance SHALL expose a readonly nullable `dialog` reference. The adapter SHALL preserve ordinary attributes, classes, styles and listeners without allowing raw open, role, naming or controller attribute overrides.

#### Scenario: Render and hydrate both initial states

- **WHEN** a caller server-renders closed or initially open state with generated or explicit id
- **THEN** markup is closed without a DOM dependency and hydration retains the same named nodes without mismatch, entering the top layer only for an open model after mount

#### Scenario: Update structured content

- **WHEN** the parent changes title, slots, close label and forwarded attributes
- **THEN** the live dialog reflects those changes without replacing the dialog or altering its open state

### Requirement: Controlled native lifecycle

The adapter SHALL use the native Drawer behavior for drawer opening, focus, cancellation, form dismissal, marked close controls, optional `backdropClose` and teardown. It SHALL synchronously forward `cancel` with the original event, report `close` once with the completed return value, and emit `update:modelValue(false)` once per completed user close while the model remains true. Prop changes SHALL NOT emit model edits. A dismissed dialog SHALL reconcile to the latest model after Vue updates.

#### Scenario: Native cancellation and dismissal

- **WHEN** Escape is prevented, then allowed, or the user completes a dialog form, a marked control or scoped close
- **THEN** prevention leaves the dialog open with no close or model edit, and each completed dismissal reports its own return value, requests false once and restores eligible launcher focus on acceptance

#### Scenario: Backdrop opt in

- **WHEN** the pointer starts or finishes inside the surface, or backdrop dismissal is off
- **THEN** the dialog stays open; only a complete exterior gesture with dismissal enabled closes it

#### Scenario: Reject and reopen

- **WHEN** a parent ignores a dismissal request or rapidly toggles false and true across updates
- **THEN** the same dialog returns to the drawer top layer, with fresh return value and no duplicate model request or stale close affecting the next cycle

<!-- failure-invariant: drawer-reconcile concern=state-machine -->

#### Scenario: Remove and remount

- **WHEN** the parent removes an open dialog and mounts another
- **THEN** the old dialog closes without component notifications, background interaction returns and the replacement handles events exactly once

### Requirement: Accessible source-backed consumer

A hydrated Vue consumer SHALL demonstrate an application-owned decision, native autofocus, keyboard containment, inert background, focus return and real open-state visual evidence with the existing responsive structured Drawer CSS.

#### Scenario: Review long content

- **WHEN** the consumer opens at desktop and at 320px with long body content
- **THEN** the source-backed surface, visible keyboard focus and readable text are retained, the body scrolls locally and the header and footer remain usable within the viewport
