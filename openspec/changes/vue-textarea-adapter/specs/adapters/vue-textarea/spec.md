## Purpose

Provide a controlled Vue multiline field that preserves native editing, labeling, accessibility and form behavior in SHLZ applications.

## ADDED Requirements

### Requirement: Typed multiline field

`@shlz/vue` SHALL export `ShlzTextarea` requiring a string `modelValue` and a visible nonblank string `label`. The adapter SHALL render the documented native Textarea composition and SHALL accept native textarea attributes without introducing size, counter or auto-grow modes.

#### Scenario: Focus by label

- **WHEN** a user clicks the visible label of an enabled textarea
- **THEN** the associated native textarea receives focus and retains its accessible label after multiline text entry

#### Scenario: Packed type checking

- **WHEN** a typed consumer omits the label, supplies a numeric model, requests a size or supplies an input-only type
- **THEN** type checking rejects the usage

### Requirement: Vue multiline editing contract

The adapter SHALL emit `update:modelValue` with the native string on committed edits, forward native `input` and `change` listeners once per corresponding event, preserve newline content and reflect parent updates without emitting in response.

#### Scenario: Multiline edit and change

- **WHEN** a user enters multiple lines and commits by leaving the field
- **THEN** each input event updates the model once, the native change listener receives the original change event and the model preserves newline characters

#### Scenario: Composition

- **WHEN** a user enters multiline text through an IME
- **THEN** intermediate composing events reach native listeners without publishing partial model values and the committed string reaches the model once

#### Scenario: Parent replacement

- **WHEN** the parent clears or replaces the model with long multiline content
- **THEN** the displayed value changes without synthetic input, change or model feedback and the native textarea node remains stable

### Requirement: Application-owned form, constraints and errors

The adapter SHALL forward native form and constraint attributes to the textarea, expose the textarea as `element`, and render nonblank `error` text as a linked description with `aria-invalid=true`. The application SHALL own validation, reset, counters and persistence.

#### Scenario: Description changes

- **WHEN** an error appears and is later cleared
- **THEN** the visible label remains the accessible name, the error is appended to existing description references only while present, and clearing removes only adapter-owned invalid state and error reference

#### Scenario: Native form participation

- **WHEN** named enabled, readonly and disabled textareas are submitted with `maxlength`
- **THEN** enabled and readonly values participate in FormData, disabled values do not, and native maxlength constrains user editing without creating a library-owned counter

#### Scenario: Reset policy

- **WHEN** the consumer handles form reset by restoring its initial multiline model
- **THEN** the displayed and submitted values match that model without a spurious edit

### Requirement: Server-safe textarea instances

The adapter SHALL import and render without DOM globals and hydrate matching textareas without replacing native controls or changing label and error associations.

#### Scenario: Hydrate adjacent textareas

- **WHEN** two server-rendered textareas with errors hydrate with identical props
- **THEN** their references remain distinct and stable, explicit textarea IDs are preserved and editing one textarea does not change the other

### Requirement: Source-backed long-content presentation

The adapter SHALL reuse the existing source-backed Textarea styles and SHALL remain within a narrow consumer viewport while displaying multiline and very long content.

#### Scenario: Long narrow content

- **WHEN** long Cyrillic and Latin multiline content is shown at a 320px viewport
- **THEN** the field stays within the viewport, text wraps, and real hover, focus, invalid, readonly and disabled states retain the documented native paint and semantics
