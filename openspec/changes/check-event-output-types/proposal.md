## Why

Issue #208 shows that removing FileUploadFilesDetail.source escapes the input-oriented API check.

## What Changes

Check event payloads as outputs and preserve input compatibility checks.

## Capabilities

### Modified Capabilities

- `package-api-compatibility`: protect consumers reading typed event details.

## Impact

Package smoke comparator, regression tests and documentation only. No package or baseline changes.
