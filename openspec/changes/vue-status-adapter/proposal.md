## Why

Issue #92 V11 needs a Vue-native way to render the existing Status primitive without duplicating its source-backed paint contract or turning paint names into application business states.

## What Changes

- Export a typed, non-interactive `ShlzStatus` from the private `@shlz/vue` package.
- Render reactive consumer text with one of the nine existing Status paint families, including the default blue family.
- Prove server-safe import, matching-input SSR/hydration, long-content composition, accessibility, focused visual fidelity, and one application-owned Vue consumer occurrence.
- Keep business vocabulary, status-to-paint mapping, transitions, localization, and live announcements consumer-owned.
- Exclude icons, actions, dismiss behavior, domain status enums, new design values, Nuxt integration, package publication, and changes to the framework-neutral Status contract.

## Capabilities

### New Capabilities

- `adapters/vue-status`: Present application-owned text using the existing source-backed Status paint families through the optional Vue adapter.

### Modified Capabilities

None.

## Impact

This is an additive public interface in the private `@shlz/vue` package, backed by existing `@shlz/styles` Status classes and Vue 3.5 peer compatibility. Implementation and evidence will touch the Vue export/module, its documentation and packed-contract checks, the isolated Vue consumer and focused browser coverage, and the Status audit census/manifest. It adds no runtime dependency, controller, external effect, release, or registry publication.
