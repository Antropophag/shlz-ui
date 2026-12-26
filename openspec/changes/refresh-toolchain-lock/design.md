## Context

The root pins semver exactly. Other affected packages already admit compatible updates, including source-map-js through the Vue workspace.

## Goals / Non-Goals

Refresh npm resolutions without changing package exports, introducing overrides or enforcing a new CI policy.

## Decisions

Update the exact pin explicitly and resolve the remaining fixes with npm in lock-only mode without lifecycle scripts. Reject forced upgrades and inspect version and integrity changes rather than rebuilding the entire graph. A broad refresh would change unrelated tools, while overrides would impose transitive constraints even after parent packages update. Neither is needed because the existing ranges admit patched versions. The workspace owns the lock; downstream applications retain their own resolution policy.

## Risks / Trade-offs

Audit results depend on the registry and time. Compare both trees against the same advisory set and report any new findings separately. Verify clean installation, builds, tests and packed imports because transitive tooling changes can affect output. Revert the metadata pair together if compatibility breaks.
