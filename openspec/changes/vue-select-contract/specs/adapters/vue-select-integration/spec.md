## Purpose

Decide and verify controlled single-selection integration in a test-only Vue probe with the existing SelectController. No adapter is exported.

## ADDED Requirements

### Requirement: Controlled value against current options

The probe SHALL project a parent-owned string `modelValue` onto options identified by unique string values, with plain text labels and one explicit empty-string option. After Vue settles, the trigger text, hidden value and sole selected option SHALL agree with the current matching option, or the empty option when unmatched. Parent writes and option edits SHALL NOT publish native or model events.

#### Scenario: Parent chooses and edits options

- **WHEN** a Vue parent mounts with a selected value, changes it, then replaces and reorders options while renaming the selected label
- **THEN** each projection matches the current option and no events are observed

#### Scenario: Missing and restored selection

- **WHEN** the parent removes the selected value and later supplies it again
- **THEN** the empty option is selected in the interim, the original parent value is preserved and its restored label appears without events

### Requirement: Single commit channel

The probe SHALL use the actual controller for option clicks, preserve its one bubbling hidden-input `input` then `change` pair and publish exactly one Vue `update:modelValue` string per commit from `change` alone. After the Vue flush the parent's actual value SHALL win without a second event cycle.

#### Scenario: Accept a dynamically added option and reselect it

- **WHEN** the user chooses a newly inserted option and then chooses it again with the parent accepting updates
- **THEN** each action produces one native pair and one Vue request for that value, and selection matches the accepted model

#### Scenario: Reject a commit

- **WHEN** the parent receives the request but leaves its model unchanged
- **THEN** the controller projection returns to the parent's value and no compensating native or Vue events occur
