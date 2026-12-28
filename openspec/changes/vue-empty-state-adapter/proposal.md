## Why

Issue #92 V15 needs a Vue-facing Empty State module that preserves the existing framework-neutral compositions without making Vue own empty-data state, actions, or application lifecycle.

## What Changes

- Export a typed `ShlzEmptyState` from the private `@shlz/vue` package.
- Present the existing fluid, Simple, Customize, and Basic compositions through semantic named regions with source-backed classes.
- Preserve application ownership of visibility, text, illustrations, and nested Button or Link actions.
- Prove packed types, SSR/hydration, reactive slot/prop updates, accessibility, source fidelity, narrow layout, long content, and a real Vue consumer occurrence.
- Exclude loading/error/retry ownership, live announcements, action events, automatic illustrations, new design values, npm publication, Nuxt-specific integration, and application migration.

## Capabilities

### New Capabilities

- `adapters/vue-empty-state`: Render a semantic, SSR-safe Vue Empty State using the established framework-neutral regions and variants.

### Modified Capabilities

None.

## Impact

The implementation will add one module and export to `@shlz/vue`, extend its package documentation and focused contract oracle, and add one classified Vue consumer composition with browser/audit evidence. It depends on Vue 3.5, `@shlz/styles`, the existing Empty State contract, and nested components supplied by the consumer; it changes no core styles, behaviors, design-source files, package publishing, or existing consumer interface.
