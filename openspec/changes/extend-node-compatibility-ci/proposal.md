## Why

Node 22 alone missed the calendar regression on runtimes that expose `Intl.Locale.getWeekInfo()`. Run the full unit suite on two additional versions to catch similar compatibility issues.

## What Changes

- Add independent Node 24 and 26 checks for the same events as current CI.
- Preserve the Node 22 checks and avoid duplicating browser and release work.

## Capabilities

### New Capabilities

- `tooling/node-compatibility`: visible per-version unit results for the workspace.

### Modified Capabilities

None.

## Impact

Two additional Linux jobs consume runner minutes and require npm access. No change to branch protections, permissions, release policy, package support guarantees or product behavior.
