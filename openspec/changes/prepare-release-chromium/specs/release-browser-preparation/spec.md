## ADDED Requirements

### Requirement: Prepare the publish browser on a fresh runner

The release workflow SHALL install the lockfile-selected Playwright Chromium and its system dependencies after dependency installation and before checks only for publish, without requiring cached browsers or release credentials for setup.

#### Scenario: Publish with an empty browser cache

- **WHEN** a publish run validates source on a clean Ubuntu runner
- **THEN** browser setup precedes `npm run check` and a setup failure prevents candidate creation

#### Scenario: Rollback

- **WHEN** rollback is selected
- **THEN** browser setup and publish checks are skipped
