## Why

Vue consumers currently assemble sprite references and accessible SVG markup themselves. Issue #92 V03 needs one consistent interface before more controls embed icons.

## What Changes

- Export `ShlzIcon` from `@shlz/vue` with typed names, an application-provided sprite URL and optional label.
- Exercise standalone and Button compositions in the V02 consumer, including server rendering and hydration.

## Capabilities

### New Capabilities

- `adapters/vue-icon`: Render decorative and named icons from the existing SHLZ sprite.

### Modified Capabilities

## Impact

Adds a dependency on the public `@shlz/icons` interface to the optional Vue package. Existing Button and framework-independent consumers keep their contracts. Broken asset URLs and duplicate accessible names are the primary risks. No new artwork, global sprite loader, CSS variants, Nuxt integration or publication.
