## Why

The npm workspace resolves eleven packages with reported advisories, including three critical findings. Updating the lock must also cover the Vue consumer's non-development dependency tree.

## What Changes

- Refresh affected resolutions within their major versions and update the exact root semver pin.
- Require clean-install evidence for the audited workspace and its production subset, without suppressing advisories.

## Capabilities

### New Capabilities

- `tooling/dependency-remediation`: verify the resolved dependency graph against the reported advisories without changing consumer contracts.

### Modified Capabilities

None.

## Impact

Only root npm metadata changes at runtime installation. Registry access is required. Vite and CSS tooling changes may affect output, so verify builds and packed consumers. No changes to published package manifests, CI permissions, release policy, SVGs or component APIs.
