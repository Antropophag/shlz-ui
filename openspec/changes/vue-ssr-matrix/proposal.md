## Why

Issue #92 V33 needs aggregate evidence that new Vue exports cannot silently bypass SSR coverage.

## What Changes

Audit the shipped Vue adapters using the existing consumer and component lifecycle tests. Document the supported initial overlay states.

## Capabilities

### New Capabilities

- `vue-ssr-matrix`: executable SSR compatibility evidence.

### Modified Capabilities

None.

## Impact

Vue tests and documentation only. No package API, Nuxt integration, certification or V34 changes.
