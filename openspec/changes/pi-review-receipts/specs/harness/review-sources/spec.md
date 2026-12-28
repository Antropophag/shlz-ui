## Purpose

Identify independent review sessions truthfully across supported JSONL runtimes.

## ADDED Requirements

### Requirement: Supported review sources

The harness SHALL accept only `pi-jsonl` and `codex-exec-jsonl` on each axis, preserving the supplied source and runtime ID. Each ID SHALL be a nonempty string without surrounding whitespace. The caller supplies the ID from the runtime, not a local label.

#### Scenario: Pi reports

- **WHEN** independent Pi sessions pass Standards and Spec on the requested candidate and contract
- **THEN** the review receipt preserves both Pi sources and IDs

#### Scenario: Compatibility

- **WHEN** either or both passing axes originate in Codex JSONL with distinct IDs
- **THEN** the review remains valid without relabeling

#### Scenario: Invalid provenance

- **WHEN** an axis has an unknown or missing source, malformed identity, or reuses the other ID even under a different source
- **THEN** the harness rejects the review

#### Scenario: Stale or incomplete review

- **WHEN** an axis is absent, did not pass, or names another candidate or contract
- **THEN** the harness rejects the review regardless of source
