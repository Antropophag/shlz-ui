## Why

V10 of #92 needs a Vue identity marker that preserves the core Avatar variants and avoids duplicate accessible names.

## What Changes

- Add typed `ShlzAvatar` and verify reactive content, decorative and named rendering in the Vue consumer.

## Capabilities

### New Capabilities

- `adapters/vue-avatar`: Present one source-backed image, text or icon at a supported size.

### Modified Capabilities

## Impact

Additive to the private Vue package; existing Avatar CSS and consumer-owned assets remain prerequisites. Avoid invalid content combinations and stale labels. No upload, automatic fallback, new shapes, badge, clickable variant or publication.
