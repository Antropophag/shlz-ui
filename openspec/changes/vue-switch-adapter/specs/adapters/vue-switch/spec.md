## Purpose

Let Vue consumers toggle independent boolean settings with native keyboard and form behavior.

## ADDED Requirements

### Requirement: Labeled boolean switch

`@shlz/vue` SHALL expose `ShlzSwitch` requiring a nonblank string label and boolean modelValue. It SHALL render a labeled native checkbox with switch role and checked state from the model. Supported sizes SHALL be medium (default 38×20) and small (24×14).

#### Scenario: Typed usage

- **WHEN** a caller supplies a string model, indeterminate, checked, a conflicting role or unsupported size
- **THEN** public types reject that usage

#### Scenario: Server rendering and hydration

- **WHEN** adjacent on and off switches hydrate with matching props
- **THEN** native nodes, names and states are retained without mismatches and toggling one leaves the other unchanged

### Requirement: Immediate setting changes

The adapter SHALL publish a boolean once per native change, forward native input and change listeners and expose the input as `element`. Consumers own reset and persistence.

#### Scenario: Activate and reset

- **WHEN** a user clicks the label or presses Space on an enabled switch
- **THEN** its accessible name stays stable, the application reflects the new state immediately and a subsequent parent reset restores the switch without emitting edits

#### Scenario: Native form data

- **WHEN** a form containing named switches is serialized
- **THEN** only enabled checked switches contribute their string values and disabled switches cannot be toggled by user interaction
