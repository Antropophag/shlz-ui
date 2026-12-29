## ADDED Requirements

### Requirement: Controlled date-only requests

The Vue boundary SHALL take `mode: "single"` with `modelValue: string` (Gregorian YYYY-MM-DD or empty string) or `mode: "range"` with `modelValue: { start: string; end: string } | null` (ordered ISO endpoints or empty). It SHALL request exactly one `update:modelValue` with a detached value per own-root `shlz:date-picker-change`, never infer one from field, native or Calendar events, and reconcile to the latest parent value without echo after Vue flush.

#### Scenario: Parent authority

- **WHEN** a single date is accepted, refused, or replaced externally
- **THEN** the committed field and Calendar follow the parent, and external writes issue no request

#### Scenario: Range commits

- **WHEN** Calendar starts a provisional range and then completes it
- **THEN** only completion requests the ordered range

#### Scenario: Field draft

- **WHEN** the first valid range field commits against an empty peer
- **THEN** the picker requests null and retains the editable endpoint if the parent remains null, allowing the second field to complete the range

### Requirement: Hydration and independent ownership

The Vue boundary SHALL render a deterministic empty host with explicit unique id per instance, attach DatePickerController only after mount, and dispose controller and listeners on replacement or unmount. It SHALL use the embedded CalendarController for dates without requiring Calendar Grid.

#### Scenario: SSR and teardown

- **WHEN** independent requests render and hydrate the same inputs
- **THEN** the host survives hydration, only the client creates controls, and teardown leaves no active request bridge

#### Scenario: Adjacent disclosure table

- **WHEN** Calendar Grid disclosures and picker commits occur on one page
- **THEN** neither changes the other's model or emits the other's request
