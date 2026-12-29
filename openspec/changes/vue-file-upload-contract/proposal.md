## Why

GitHub #92 V40 must separate the browser's transient selection from application state before V41.

## What Changes

- Specify an app-owned file model, selection and removal requests and lifecycle.
- Probe SSR hydration and native events with the existing controller.

## Capabilities

### New Capabilities

- `adapters/vue-file-upload-integration`: contract discovery only.

## Impact

Private tests and inventory only. No package, backend, public adapter or gate promotion.
