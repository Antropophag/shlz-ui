## ADDED Requirements

### Requirement: Prepare the publish browser on a fresh runner

The release workflow SHALL install the lockfile-selected Playwright Chromium and its system dependencies after dependency installation and before checks only for publish, without requiring cached browsers or release credentials for setup.

#### Scenario: Publish with an empty browser cache

- **WHEN** a publish run validates source on a clean Ubuntu runner
- **THEN** browser setup precedes `npm run check` and a setup failure prevents candidate creation

#### Scenario: Rollback

- **WHEN** rollback is selected
- **THEN** browser setup and publish checks are skipped

#### Scenario: Exercise the same setup in CI

- **WHEN** the Ubuntu browser and visual tests job runs
- **THEN** it uses the publish installation command in an empty job-specific browser directory and launches the installed Chromium in the existing browser and Vue suites without a second installation
