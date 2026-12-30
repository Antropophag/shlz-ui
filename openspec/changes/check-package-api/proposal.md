## Why

Installation smoke tests can pass after consumers lose a named export or accepted input (#177).

## What Changes

Compare installed local core tarballs with a pinned build and print actionable differences. Document the release decision and remaining manual checks.

## Capabilities

### New Capabilities

- `package-api-compatibility`: detect regressions in public ESM names and declaration compatibility.

### Modified Capabilities

None.

## Impact

Uses existing TypeScript in package CI. No package or publishing changes. Structural checks cannot prove runtime semantics, CSS or Vue compatibility.
