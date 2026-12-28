## Why

GitHub #92 V29 consumers need contextual feedback without a global service.

## What Changes

Export ShlzNotification from the optional Vue adapter, with local native controls and explicit announcement policy. No Snackbar, global service, timer, or core changes.

## Capabilities

### New Capabilities

- `adapters/vue-notification`: SSR-safe contextual feedback.

## Impact

Vue package, Vue consumer, adapter tests, documentation and census only.
