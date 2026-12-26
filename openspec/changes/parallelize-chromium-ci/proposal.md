## Why

The Chromium suite took 18m10s in GitHub Actions run 51886900891, compared with 16s for browser installation. File-level concurrency can reduce the time spent waiting for CI without adding another runner.

## What Changes

- Run the existing full Chromium suite with two Playwright workers in CI only.
- Keep local runs, visual comparisons, retries and all other jobs unchanged.

## Capabilities

### New Capabilities

- `tooling/chromium-ci-concurrency`: bounded file-level concurrency for the existing browser check.

### Modified Capabilities

None.

## Impact

The worker override affects CI only. Icon tests wait for the existing complete catalog count and overlay tests wait for Showcase initialization before inspecting deferred content, including in local runs. Runner contention can cause timing regressions; compare identical test selections and verify the full Linux suite. No package, permission, deployment, snapshot or browser coverage changes.
