## Why

GitHub #92 V13 needs a Vue representation of the existing generic Tag without widening its source-backed presentation contract or conflating it with interactive Person Tag. The adapter should give Vue consumers a typed, SSR-safe seam while the framework-agnostic HTML and CSS remain authoritative.

## What Changes

- Export a typed `ShlzTag` module from private package `@shlz/vue` for the existing filled and outlined generic Tag variants.
- Render consumer slot content in the established non-interactive `span.shlz-tag` structure, forwarding only presentation-safe root attributes.
- Add packed type, SSR/hydration, reactive consumer, accessibility, focused visual, content-stress, census, and regression evidence for the Vue occurrence family.
- Keep Person Tag, icons, removal, selection, semantic colors, disabled states, controller behavior, navigation, package publication, and new core design values outside this change.

## Capabilities

### New Capabilities

- `adapters/vue-tag`: Present short consumer-owned metadata as an SSR-safe filled or outlined Vue Tag without control semantics.

### Modified Capabilities

None.

## Impact

The change is additive to the private `@shlz/vue` interface and its existing Vue consumer/evidence seams. It reuses `@shlz/styles` and the established Tag source contract without adding dependencies or changing framework-agnostic styles. Invalid variants or adapter-owned interaction props must be rejected by packed public types; runtime attrs must not turn the Tag root into a control. The original source remains `shlz-design-source/raw/svg/Tag.svg`, which is read-only.
