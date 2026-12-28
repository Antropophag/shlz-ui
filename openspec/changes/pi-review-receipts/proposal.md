## Why

Independent Pi reviews currently fail the harness source check even when both axes passed for the same candidate and contract. Recording them as Codex runs would misstate their origin.

## What Changes

- Accept `pi-jsonl` alongside `codex-exec-jsonl` in review input and document the runtime-issued session identity.
- Keep the two-axis guard and test failure cases.

## Capabilities

### New Capabilities

- `harness/review-sources`: Recognize Pi review provenance without changing the existing receipt envelope.

### Modified Capabilities

## Impact

Only the review validator, tests and validation guidance change. No new dependency, worker launcher, raw-log storage or changes to isolated execution, product APIs, CI or release automation. A source change must not let one session count twice.
