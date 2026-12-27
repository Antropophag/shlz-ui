## Why

Issue #92 V09 needs native navigation in Vue without converting anchors into buttons or introducing a router dependency.

## What Changes

- Export `ShlzLink` for destinations and unavailable text, including reactive slot content and server rendering.

## Capabilities

### New Capabilities

- `adapters/vue-link`: Native anchor semantics for Vue consumers.

### Modified Capabilities

## Impact

Additive to the private Vue package and its consumer, using existing Link styles. Avoid focusable placeholders and stale handlers. No router integration, application routes, new URLs, styling variants or release.
