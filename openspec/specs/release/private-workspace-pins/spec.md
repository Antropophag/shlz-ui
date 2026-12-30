# Private workspace pins Specification

## Purpose

Keep the two private Vue workspaces compatible with a versioned core without admitting unrelated manifest edits or publishing those workspaces.

## Requirements

### Requirement: Private Vue consumers track the fixed core version

Version PR validation SHALL require exact candidate versions for `@shlz/behaviors` and `@shlz/icons` dependencies and the `@shlz/styles` peer dependency in `packages/vue/package.json`, and the `@shlz/styles` dependency in `apps/vue-consumer/package.json`. All other manifest values SHALL equal their merge-base values. Neither workspace joins the published set.

#### Scenario: Generated upgrade

- **WHEN** an otherwise valid four-package version PR updates only these four consumer pins to the shared version
- **THEN** release intent passes without requiring a Vue release

#### Scenario: Unrelated modification

- **WHEN** a version PR also changes a script, privacy, workspace version, Vue range or another dependency in either manifest
- **THEN** release intent fails

#### Scenario: Incomplete synchronization

- **WHEN** a manifest is missing, a pin is absent, stale or ranged, or its base cannot be verified
- **THEN** release intent fails before publication
