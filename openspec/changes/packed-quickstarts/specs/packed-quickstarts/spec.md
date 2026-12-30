## ADDED Requirements

### Requirement: Executable external quickstarts

CI SHALL run the documented HTML, PHP and Vue examples outside the workspace with local tarballs and explicit CSS order, without implying registry availability for the private adapter.

#### Scenario: Framework-free consumers

- **WHEN** HTML and PHP-rendered examples run with core tarballs and no Vue
- **THEN** interaction works and teardown stops the behavior

#### Scenario: Optional Vue consumer

- **WHEN** the private adapter and compatible peers are installed
- **THEN** the example responds to interaction and unmounts

#### Scenario: Invalid example import

- **WHEN** an example imports an unexported package path
- **THEN** the same build used for the documented example rejects it
