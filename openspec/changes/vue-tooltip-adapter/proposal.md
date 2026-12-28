## Why

Issue #92 V21 needs a Vue 3 Tooltip that reuses the verified framework-agnostic Tooltip behavior instead of making each Vue consumer reproduce controller wiring, identifiers, accessibility linkage, and teardown.

## What Changes

- Add a typed `ShlzTooltip` adapter that composes exactly one trigger with a short, non-interactive tooltip surface.
- Preserve the core controller's focus, hover, Escape, positioning, description-linkage, and teardown contract across reactive updates and repeated mount/unmount.
- Add packed-package, SSR/hydration, browser, accessibility, focused visual, content-stress, occurrence, and real-consumer evidence for the Vue occurrence.
- Keep plain HTML/PHP behavior unchanged and keep Vue out of the framework-agnostic packages.

## Capabilities

### New Capabilities

- `adapters/vue-tooltip`: Vue composition, public interface, SSR-safe lifecycle, reactive inputs, and evidence for the existing Tooltip contract.

### Modified Capabilities

## Impact

Additive changes are expected in `@shlz/vue`, its packed tests and Vue consumer, plus Tooltip/Vue audit evidence. The adapter depends on the public `@shlz/behaviors` Tooltip controller and existing `@shlz/styles` classes; it adds no positioning engine, Vue directive, teleport/portal system, rich interactive content, touch-only activation, controlled-open model, publication workflow, or Nuxt-specific integration.
