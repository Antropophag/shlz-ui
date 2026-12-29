## Why

Version PR #80 updates four internal dependency pins in two private Vue workspaces. CI job 162621925800 rejected the generated release because the version PR path filter predates those consumers.

## What Changes

- Accept only the expected core dependency substitutions in those two manifests.
- Reject unrelated edits and missing or stale pins without publishing Vue or changing the release group.

## Capabilities

### New Capabilities

- `release/private-workspace-pins`: version PR validation for private Vue consumers.

### Modified Capabilities

None.

## Impact

`tools/release.mjs`, focused release tests and release documentation. No workflow permissions, registry writes or changes to ordinary PR release intent.
