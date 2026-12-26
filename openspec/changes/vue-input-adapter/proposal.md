## Why

The Vue consumer still uses a bare Draft input. Issue #92 V04 needs a reusable single-line field that keeps Vue state, native form events and accessible errors consistent without duplicating core styles.

## What Changes

- Export `ShlzInput` from `@shlz/vue` with a string model, persistent label, optional error and two existing field sizes.
- Replace the Draft input in the Vue consumer and cover composition, native reset, SSR and hydration.

## Capabilities

### New Capabilities

- `adapters/vue-input`: Controlled text entry using the existing native SHLZ field composition.

### Modified Capabilities

## Impact

Additive to the private Vue package; depends on Vue 3.5 and `@shlz/styles`. The main risks are duplicate events, interrupted IME composition, reset drift and unstable error associations. No core CSS change, validation engine, numeric coercion, masking, Advanced actions, Textarea, Nuxt or publication.
