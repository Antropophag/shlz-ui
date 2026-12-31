## Context

The release job shares dependency installation and revision checks across both operations.

## Goals / Non-Goals

Support a cold browser cache without changing rollback, package interfaces or release authority.

## Decisions

Use the local Playwright test CLI as in CI smoke, not an unpinned download via npx. Guard a separate step like candidate validation so default step failure blocks subsequent publication. Verify order and guards in the workflow tests and exercise a fresh browser directory in the existing Ubuntu CI browser job. Export the directory through GITHUB_ENV so installation and both suites share it without a second download.

## Risks / Trade-offs

Downloads add latency and network dependency. Do not mask failures with a cache fallback. No migration required.
