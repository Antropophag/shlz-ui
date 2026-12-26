## Why

Issue #92 V05 needs a reusable Vue multiline field. The framework-neutral Textarea primitive already owns source-backed layout and native semantics, but Vue consumers otherwise repeat controlled-model, labeling and error wiring.

## What Changes

- Export `ShlzTextarea` from `@shlz/vue` with a required string model and visible label, optional error, native textarea attributes and an exposed native element.
- Add an application-owned multiline comment to the Vue consumer and cover long content, model replacement, native events, form reset, SSR and hydration.
- Record Vue Textarea occurrences and independent completion evidence without changing core styles or behavior.

## Capabilities

### New Capabilities

- `adapters/vue-textarea`: Controlled multiline plain-text entry using the existing native SHLZ Textarea composition.

### Modified Capabilities

## Impact

Additive to the private Vue package; depends on Vue 3.5 and `@shlz/styles`. The main risks are duplicate model publication, interrupted IME composition, reset drift, unstable error associations and accidental counter ownership. No core CSS change, auto-grow, rich text, validation engine, live counter, Nuxt, release or package publication.
