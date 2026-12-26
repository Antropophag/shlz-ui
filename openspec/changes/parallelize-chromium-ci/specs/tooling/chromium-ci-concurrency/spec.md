## Purpose

Reduce latency of the existing browser check while preserving test coverage and failure reporting.

## ADDED Requirements

### Requirement: Bounded Chromium concurrency

The Browser and visual tests job SHALL run the full Chromium suite with two workers at file granularity and retain the existing visual comparisons and retries. Local defaults, Vue and cross-browser smoke execution SHALL remain unchanged.

#### Scenario: Full CI discovery

- **WHEN** the CI command discovers tests with two workers
- **THEN** it selects the same test identities as the single-worker command and preserves order within each file

### Requirement: Catalog test readiness

Every icon browser test SHALL wait for the complete catalog before accessing its cards, regardless of worker count.

#### Scenario: Deferred catalog rendering

- **WHEN** navigation finishes before catalog rendering
- **THEN** shared setup waits for the existing 181-card assertion to pass before test-specific DOM reads

### Requirement: Overlay test readiness

Overlay browser tests SHALL wait for Showcase initialization before using Modal and Drawer controllers.

#### Scenario: Navigation finishes before enhancement

- **WHEN** the full document is still loading after navigation
- **THEN** overlay setup waits for the loader's ready state before running test-specific checks

### Requirement: Preserve failure reporting

CI SHALL propagate a failing Chromium command without weakening the configured retry policy.

#### Scenario: Browser failure

- **WHEN** a Chromium test exhausts its configured retries
- **THEN** the browser check fails rather than suppressing the failure or updating snapshots
