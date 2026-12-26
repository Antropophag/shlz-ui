## Purpose

Expose workspace unit test failures that depend on the Node runtime without duplicating unrelated CI duties.

## ADDED Requirements

### Requirement: Independent compatibility checks

CI SHALL retain Required checks on Node 22 and report separate full unit suite outcomes for Node 24 and 26 with read-only repository access.

#### Scenario: Clean CI run

- **WHEN** a pull request targets main or a commit is pushed to main
- **THEN** each additional version installs from the lock with dependency lifecycle scripts disabled and builds generated package outputs before running the unit suite, without publishing or running browser tests

#### Scenario: One version fails

- **WHEN** the suite fails on one additional runtime
- **THEN** its check reports failure without cancelling the other runtime's check
