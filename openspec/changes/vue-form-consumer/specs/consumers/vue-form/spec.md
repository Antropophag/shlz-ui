## ADDED Requirements

### Requirement: Application request form

The Vue consumer SHALL compose ShlzInput, ShlzSelect and ShlzButton in an SSR native form with application-owned state and no network submission.

#### Scenario: Hydrated keyboard submission

- **WHEN** a user edits the subject, chooses a destination and submits by keyboard after hydration
- **THEN** the server controls are retained and the local result contains the successful values without navigation

#### Scenario: Conditional destination

- **WHEN** the user hides the destination, submits, and restores it
- **THEN** the absent control is omitted from submission and the remounted Select retains its draft and supports keyboard selection

#### Scenario: Refresh and reset

- **WHEN** destinations change to long labels on a narrow screen and the user resets
- **THEN** the replacement selection fits the form and reset restores initial values, options and visibility and clears the result
