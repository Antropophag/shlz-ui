## Purpose

Reduce latency of the existing browser check while preserving test coverage and failure reporting.

## ADDED Requirements

### Requirement: Bounded Chromium concurrency

The Browser and visual tests job SHALL run the full Chromium suite with two workers at file granularity and retain the existing visual comparisons and retries. Local defaults, Vue and cross-browser smoke execution SHALL remain unchanged.

#### Scenario: Full CI discovery

- **WHEN** the CI command discovers tests with two workers
- **THEN** it selects the same test identities as the single-worker command and preserves order within each file

#### Scenario: Browser failure

- **WHEN** a Chromium test exhausts its configured retries
- **THEN** the browser check fails rather than suppressing the failure or updating snapshots
