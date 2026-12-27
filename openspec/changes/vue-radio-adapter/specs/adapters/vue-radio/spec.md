## Purpose

Let Vue forms select one string value using accessible native radio groups and existing SHLZ styles.

## ADDED Requirements

### Requirement: Typed native option

`@shlz/vue` SHALL expose `ShlzRadio` with required string `label`, `name`, `value` and required string or null `modelValue`. Consumers provide nonblank labels, one shared nonblank name and unique option values inside a fieldset with a legend. The adapter SHALL render a wrapping choice label and native radio, forward native attributes and expose the input as `element`.

#### Scenario: Typed consumption

- **WHEN** a caller omits the name or supplies a boolean model, numeric option or checked override
- **THEN** the public types reject that usage

#### Scenario: Form participation

- **WHEN** a form is serialized
- **THEN** only the selected enabled option contributes its name and value; disabled or unselected options contribute nothing

### Requirement: Selection ownership

The adapter SHALL check an option exactly when its value matches the model, publish one `update:modelValue` on native selection and preserve native input and change listeners.

#### Scenario: Keyboard and pointer

- **WHEN** a label, Space or arrow key selects an enabled option
- **THEN** the browser excludes peers, skips disabled options during arrow navigation and delivers native events and the selected string once without changing other groups

#### Scenario: Parent replacement

- **WHEN** the parent changes the model, resets it or supplies null
- **THEN** selection follows silently and null clears all options

### Requirement: Server-safe rendering

Matching props SHALL preserve selection and native nodes through hydration without DOM globals at import or server render time.

#### Scenario: Adjacent groups

- **WHEN** groups with different names and overlapping option values hydrate
- **THEN** each retains its own selection and labels without hydration warnings
