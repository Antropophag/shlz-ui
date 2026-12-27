## Purpose

Provide a controlled Vue checkbox that preserves native labeling, keyboard, event and form behavior in SHLZ applications.

## ADDED Requirements

### Requirement: Typed boolean choice

`@shlz/vue` SHALL export `ShlzCheckbox` requiring a boolean `modelValue` and a visible nonblank string `label`. The adapter SHALL render the documented native Checkbox composition and SHALL support only the source-backed large and medium sizes.

#### Scenario: Label activation and size

- **WHEN** a user activates the visible label of an enabled large or medium checkbox
- **THEN** the associated native checkbox toggles with the corresponding 20px or 16px source-backed class and retains its accessible name

#### Scenario: Packed type checking

- **WHEN** a typed consumer omits the label, supplies a non-boolean model, requests another size or supplies a checkbox type prop
- **THEN** type checking rejects the usage

### Requirement: Controlled checked model

The adapter SHALL set native checked state from `modelValue`, emit `update:modelValue` once from each native change, forward native input and change listeners once, and reflect parent updates without synthetic events.

#### Scenario: Pointer and keyboard changes

- **WHEN** a user toggles the checkbox through its label or Space key
- **THEN** the boolean model updates once per change and native input and change listeners receive their original events once

#### Scenario: Parent replacement

- **WHEN** the parent clears or restores the boolean model
- **THEN** native checked state changes without input, change or model feedback and the native input node remains stable

### Requirement: Native form and mixed presentation

The adapter SHALL forward native form attributes, expose the checkbox as `element`, and set the native `indeterminate` property from a separate boolean prop. The application SHALL own value mapping, reset, grouping, validation and parent/child aggregation.

#### Scenario: Form participation and reset

- **WHEN** named enabled, disabled and externally associated checkboxes are submitted and the consumer resets its model
- **THEN** only enabled checked controls contribute their configured string value and reset restores the application-owned boolean without a spurious edit

#### Scenario: Indeterminate updates

- **WHEN** the parent sets or clears `indeterminate`
- **THEN** the native property and mixed visual state update without changing checked, emitting a model value or creating a third submitted value

### Requirement: Server-safe checkbox instances

The adapter SHALL import and render without DOM globals and hydrate matching checkbox markup without replacing native controls or leaking state between instances.

#### Scenario: Hydrate adjacent checkboxes

- **WHEN** two server-rendered checkboxes hydrate with different checked values and one becomes indeterminate
- **THEN** both native nodes are retained, their labels remain distinct, and changing one checkbox does not change the other

### Requirement: Source-backed interaction and content stress

The adapter SHALL reuse existing Checkbox styles and remain usable with long labels in a narrow consumer viewport.

#### Scenario: Real states and long label

- **WHEN** a long Cyrillic label is shown at a 320px viewport
- **THEN** the choice stays within the viewport and real unchecked, checked, indeterminate, focus-visible and disabled states retain documented native paint and semantics
