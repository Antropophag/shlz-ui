## Purpose

Provide a controlled Vue text field that preserves native editing, labeling, accessibility and form behavior in SHLZ applications.

## ADDED Requirements

### Requirement: Typed single-line field

`@shlz/vue` SHALL export `ShlzInput` requiring a string `modelValue` and a visible string `label`. Consumers SHALL provide a nonblank label. The adapter SHALL render the documented native label and input composition. Size SHALL be `large` (default, 40px) or `medium` (32px). Type SHALL default to `text` and also support `email`, `password`, `search`, `tel` and `url`.

#### Scenario: Focus by label

- **WHEN** a user clicks the visible label of an enabled field with a placeholder
- **THEN** the associated input receives focus and retains its accessible label after text entry

#### Scenario: Packed type checking

- **WHEN** a typed consumer omits the label, supplies a numeric model, requests a checkbox or selects an unsupported size
- **THEN** type checking rejects the usage

### Requirement: Vue editing contract

The adapter SHALL emit `update:modelValue` with the native string on committed edits, forward native `input` and `change` listeners once per corresponding event, and reflect parent updates without emitting in response.

#### Scenario: Ordinary edit and change

- **WHEN** a user edits text and commits by leaving the field
- **THEN** each input event updates the model once, the native change listener receives the original change event and no extra model update occurs on blur

#### Scenario: Composition

- **WHEN** a user enters text through an IME
- **THEN** intermediate composing events reach native listeners without publishing partial model values and the committed string reaches the model once

#### Scenario: Parent replacement

- **WHEN** the parent clears or replaces the model
- **THEN** the displayed value changes without synthetic input, change or model feedback

### Requirement: Application-owned form and errors

The adapter SHALL forward native form attributes to the input, expose the input as `element`, and render nonblank `error` text as a linked description with `aria-invalid=true`. The application owns validation and the reset value.

#### Scenario: Description changes

- **WHEN** an error appears and is later cleared
- **THEN** the persistent label remains the accessible name, the error is appended to existing description references only while present, and clearing removes the adapter's invalid state and error reference

#### Scenario: Form participation

- **WHEN** the application submits named enabled, readonly and disabled fields
- **THEN** enabled and readonly values participate in FormData, disabled values do not, and only enabled non-readonly fields are editable

#### Scenario: Reset policy

- **WHEN** the consumer handles form reset by restoring its initial model
- **THEN** the displayed and submitted values match that model without a spurious edit

### Requirement: Server-safe form instances

The adapter SHALL render without DOM globals and hydrate matching inputs without replacing the native controls or changing their label and error associations.

#### Scenario: Hydrate adjacent fields

- **WHEN** two server-rendered fields with errors hydrate with identical props
- **THEN** their references remain distinct and stable, explicit input IDs are preserved and editing one field does not change the other
