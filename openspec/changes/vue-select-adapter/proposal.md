# Vue Select adapter

## Why

V24 proved the controlled projection and event boundary for Select. V25 turns that decision into the optional Vue adapter, preserving the existing framework-neutral Select controller and source-backed styles.

## What changes

- Export a typed `ShlzSelect` controlled single-select component from `@shlz/vue`.
- Compose the existing `SelectController` for browser interaction while rendering deterministic SSR markup.
- Add one application-owned Vue consumer, focused runtime/accessibility/visual/stress evidence, documentation and an independent Vue audit manifest.

## Non-goals

Search, multiselect, status rows, async loading, virtualization, core Select changes, package publication and Nuxt-specific integration.
