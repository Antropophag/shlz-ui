## ADDED Requirements

### Requirement: Preserve event detail readers

The package comparator SHALL check public behaviors event details and output-only discriminants from the reader's perspective while preserving existing input checks.

#### Scenario: Incompatible output

- **WHEN** an event detail loses a readable field or widens its possible values
- **THEN** the comparator reports the affected public path and type as breaking

#### Scenario: Compatible output and input polarity

- **WHEN** an output narrows or gains a field, or an input widens
- **THEN** the comparison accepts that change while still rejecting narrowed inputs
