## Why

Issue #92 V16 needs a typed Vue seam for the already verified File Row primitive so Vue consumers can present file identity, optional metadata, a native primary target, and application-owned trailing commands without recreating the framework-neutral markup or turning the row into an upload engine.

## What Changes

- Export a typed, SSR-safe `ShlzFileRow` adapter from the private `@shlz/vue` package.
- Preserve the source-backed default, hover, error, long-name, and narrow-container contracts while keeping the row root non-interactive.
- Provide optional decorative visual and trailing-action slots; native primary navigation and all command effects remain application-owned.
- Add packed-package type/SSR proof, hydrated browser behavior, accessibility, focused visual, reactive/lifecycle, consumer, occurrence, and content-stress evidence.
- Exclude upload/preview/progress/fallback engines, whole-row activation, document workflow fields, editing, disabled-row behavior, package publication, and changes to the read-only design source.

## Capabilities

### New Capabilities

- `adapters/vue-file-row`: Render one source-backed File Row through a typed Vue interface with native primary semantics and application-owned commands.

### Modified Capabilities

None.

## Impact

The change is additive to `@shlz/vue` and reuses the existing `@shlz/styles` File Row contract and Vue consumer infrastructure. It depends on the existing Vue foundation and Icon adapter, changes the private package's public interface, and must reconcile File Row audit occurrences without changing framework-neutral behavior. Existing Vue adapters and plain HTML/PHP consumers remain compatible; no dependency, publishing, backend, or design-source change is introduced.
