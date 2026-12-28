## Context

Review consumes structured results, not raw logs. The caller extracts Pi's session event ID after successful completion. The current validator only recognizes one source.

## Goals / Non-Goals

Support Pi for both independent axes. Do not launch reviewers, authenticate raw logs, migrate prior receipts or change isolated workers.

## Decisions

Use an explicit per-axis allowlist rather than any string or a provider alias. Compare clean nonempty string IDs directly, never source-prefixed IDs: changing the source must not permit reuse. Keep existing outcome, head and digest checks. No schema migration is necessary.

## Risks / Trade-offs

The caller remains responsible for recording actual runtime output. Test the public review function for both sources, mixed pairs, invalid IDs, unknown sources, reused IDs and stale or missing results. Exercise the CLI with real Pi reviews before delivery.
