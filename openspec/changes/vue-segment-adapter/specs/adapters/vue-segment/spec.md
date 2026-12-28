## Purpose

Provide a controlled Vue single-choice module that preserves the source-backed Segment presentation and native radio behavior without assuming navigation or panel ownership.

## ADDED Requirements

### Requirement: Typed controlled interface

`@shlz/vue` SHALL export `ShlzSegment`, `SegmentProps`, `SegmentOption`, `SegmentIcon`, `SegmentSize`, and `SegmentHandle`. `ShlzSegment` SHALL accept a nonblank group `label` and `name`, a readonly non-empty `options` sequence, `modelValue` as a string or `null`, size `small`, `medium` (default), or `large`, and optional group `disabled`, `required`, and `form` properties. Each option SHALL have a nonblank unique string `value`, a nonblank visible `label`, optional `disabled`, and an optional decorative `SegmentIcon` containing an `@shlz/icons` name and sprite URL. The handle SHALL expose the root fieldset element.

#### Scenario: Packed type checking

- **WHEN** a packed consumer supplies no options, an unsupported size, an option without a value or visible label, or an incomplete icon descriptor
- **THEN** the public types reject that usage

#### Scenario: Render controlled selection

- **WHEN** the consumer supplies a value matching one enabled option
- **THEN** exactly that option is checked and every option remains a same-name native radio in source order

#### Scenario: No selected value

- **WHEN** `modelValue` is `null` or does not match the current options
- **THEN** no option is checked and the adapter does not invent a value or emit a corrective update

#### Scenario: Replace options and value

- **WHEN** the consumer replaces the options, their labels, disabled states, icons, or `modelValue`
- **THEN** the rendered radios and selection reflect the latest properties without stale options or duplicate handlers

### Requirement: Native choice behavior and ownership

The adapter SHALL render a named native radio group and SHALL emit `update:modelValue` with the newly checked option value after an accepted native change. Native `input` and `change` events SHALL remain observable from the group. The browser SHALL own mutual exclusion, focus, Space and Arrow-key behavior, disabled enforcement, constraint validation, and form data; the consumer SHALL own the controlled value, options, persistence, submission, and responsive placement.

#### Scenario: Pointer or Space selection

- **WHEN** a user selects a different enabled option with pointer or Space
- **THEN** that radio becomes the native selection, one native `input`, one native `change`, and one matching model update are observable

#### Scenario: Arrow-key selection

- **WHEN** focus is in the enabled group and the user presses a supported radio-group Arrow key
- **THEN** native focus and selection move together and one matching model update follows the native change

#### Scenario: Disabled selection is blocked

- **WHEN** an option or the whole group is disabled
- **THEN** pointer, keyboard, and programmatic user activation do not select it or emit a model update

#### Scenario: Form participation

- **WHEN** the selected radio belongs to a form, including through an explicit `form` property
- **THEN** native form data contains the group name and selected value, and required validity follows the native radio contract

### Requirement: Source-backed presentation and semantics

The adapter SHALL use the established Segment fieldset, visually hidden legend, option, input, label, size, and icon class contract. It SHALL expose the group name once through the legend, keep option icons decorative beside visible labels, and SHALL not add tab, navigation, toggle-button, command, or multi-selection semantics.

#### Scenario: Source-backed size and content matrix

- **WHEN** text-only and icon-leading options render at all three supported sizes
- **THEN** the group has source-backed 26, 33, or 41 pixel outer geometry, content-driven width, and one visible label per option

#### Scenario: Focus and disabled presentation

- **WHEN** a native radio receives keyboard focus or is disabled
- **THEN** the adjacent visual label reflects the existing focus-visible or disabled Segment state without a synthetic state controller

#### Scenario: Narrow and long content

- **WHEN** the group is placed in a narrow consumer with long option labels
- **THEN** it remains bounded by the existing Segment content-stress contract and does not claim equal-width, wrapping-policy, scrolling, or automatic fallback behavior

### Requirement: Stable SSR lifecycle

The adapter SHALL be importable and server-renderable without browser globals and SHALL hydrate matching server markup without warnings. Mounting, property updates, unmounting, and remounting SHALL not retain component state or multiply event handling.

#### Scenario: Hydrate a selected icon group

- **WHEN** a server-rendered group with a selected option and decorative icon hydrates with matching properties
- **THEN** the server fieldset and radios are retained, the accessible names remain singular, and no hydration warning occurs

#### Scenario: Remount the consumer

- **WHEN** the Vue consumer unmounts and mounts the Segment again before another selection
- **THEN** one accepted native change still produces exactly one model update
