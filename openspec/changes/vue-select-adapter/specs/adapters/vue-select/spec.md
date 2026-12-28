# Vue Select

## ADDED Requirements

### Requirement: Controlled single selection

`ShlzSelect` SHALL render the parent-owned string model against unique string-valued options and SHALL NOT rewrite an unmatched parent model.

#### Scenario: Parent projection and missing option

- **WHEN** the parent changes the model or options
- **THEN** the visible value, selected row and hidden form value update silently
- **AND** an absent model temporarily projects the explicit empty option without an update event
- **AND** restoring the option restores the visible selection

### Requirement: User commit boundary

The adapter SHALL preserve the core controller's native event order and publish one Vue model request from `change`.

#### Scenario: Accepted, repeated and refused selection

- **WHEN** a user selects an enabled option by pointer or keyboard
- **THEN** one native `input`, one `update:modelValue`, and one native `change` are observed in that order
- **AND** repeated selection remains an explicit request
- **AND** a refusing parent is restored silently after the Vue flush

### Requirement: Form, accessibility and lifecycle

The adapter SHALL preserve the core Select form, keyboard, naming, disabled and teardown contracts.

#### Scenario: Consumer lifecycle

- **WHEN** the component is hydrated, reconfigured, reset by its application owner, disabled, or unmounted
- **THEN** form data, focus, keyboard navigation, relationships and event counts remain correct
- **AND** no stale controller listener survives an update or unmount

### Requirement: Source-backed presentation

The adapter SHALL reuse the existing Select styles and support large/medium, error, disabled, long content and narrow viewport states without introducing design values.

#### Scenario: Focused states and stress

- **WHEN** the focused Vue fixture is inspected at desktop and narrow widths
- **THEN** closed, hover, focus-visible, opened, selected, disabled, error and long-label states use the established Select geometry and paint
