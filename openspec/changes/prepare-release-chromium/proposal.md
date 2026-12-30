## Why

Unlike CI, the protected publish job assumes a populated Playwright cache. On a fresh Ubuntu runner the browser checks can fail before candidate creation (#209).

## What Changes

Prepare Chromium and Linux dependencies from the installed Playwright CLI for publish only. Check the sequence automatically. No release activation, credentials, rollback changes or public API changes.

## Capabilities

### New Capabilities

- `release-browser-preparation`: clean-runner browser prerequisites for publish validation.

## Impact

The release workflow, existing CI browser job and workflow tests change. Browser and system package downloads require network access; failures must stop validation.
