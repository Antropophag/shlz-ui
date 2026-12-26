## Context

The existing Required checks job tests Node 22 alongside lint, release validation and packaging. Some tests import generated modules from package builds.

## Goals / Non-Goals

Expose runtime-specific failures on pull requests and main without renaming existing checks or promising new consumer support.

## Decisions

Use a separate read-only matrix with fail-fast disabled. Each leg installs from the lock with dependency lifecycle scripts disabled, generates assets, builds packages and runs all unit tests. Reusing the whole Required checks job would change its check name and triple unrelated work; a calendar-only test would miss other runtime differences. A shared composite action would couple the full-history release validation checkout to an unprivileged shallow compatibility checkout. Keep those policies separate and share the existing npm scripts instead. Reuse pinned actions and disable credential persistence on checkout.

## Risks / Trade-offs

Two runners add cost. Bound each job to ten minutes and omit browser installation and publishing. Verify both runtimes locally and inspect the resulting GitHub checks. Removing the additional job restores the original workflow without migrating consumers.
