## Why

GitHub #92 V12 needs a Vue Badge that preserves the verified framework-neutral count and dot contracts without leaking CSS modifier combinations or inventing count formatting, announcements, or interaction.

## What Changes

- Add a typed, non-interactive `ShlzBadge` export with mutually exclusive count and dot modes.
- Preserve the source-backed count sizes and paint families, the fixed dot geometry, matching-input SSR/hydration, reactive prop updates, and application-owned accessible context.
- Add packed-package, Vue consumer, browser, accessibility, focused-visual, responsive/content-stress, occurrence, and source-integrity evidence for Badge independently of Status and other Vue adapters.
- Keep publication, Status adaptation, count capping/localization, live announcements, actions, animation, and new design values outside this change.

## Capabilities

### New Capabilities

- `adapters/vue-badge`: Render a typed Vue count or dot indicator through the existing framework-neutral Badge contract.

### Modified Capabilities

None.

## Impact

The change is additive to the private `@shlz/vue` package and its existing Vue consumer/test/audit surfaces. It depends on `Bage.svg`, `docs/components/badge.md`, and `@shlz/styles`; it adds no runtime dependency, behavior controller, registry publication, or core-framework coupling. The main risks are invalid cross-mode prop combinations, inaccessible standalone meaning, accidental live or interactive semantics, source-variant drift, and confusing Vue occurrences with the already verified HTML Badge family.
