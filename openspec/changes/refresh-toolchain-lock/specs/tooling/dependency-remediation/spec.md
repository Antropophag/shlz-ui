## Purpose

Keep the workspace install free of the reported vulnerable resolutions without requiring consumers to migrate.

## ADDED Requirements

### Requirement: Remediate audited workspace resolutions

The locked workspace SHALL eliminate all reported advisories affecting the eleven vulnerable package resolutions at baseline without excluding development dependencies or changing published package contracts.

#### Scenario: Clean workspace install

- **WHEN** a maintainer installs the locked workspace and audits it against the advisory set reported for 1864b3c
- **THEN** neither the full tree nor the production subset reports any of those advisories

#### Scenario: Consumer compatibility

- **WHEN** packages are built and installed in a clean consumer with the refreshed toolchain
- **THEN** existing package entry points work without changes to consumer manifests or import paths
