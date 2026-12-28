## Why

V19 of GitHub #92 needs a Vue 3 adapter for the already verified Tabs family without letting an imperative DOM controller and Vue compete for selection or lifecycle ownership.

## What Changes

- Add a typed, controlled `ShlzTabs` interface with application-owned items and selected identity, scoped tab/panel content, and the existing underline, pill, and boxed visual families.
- Preserve the core automatic-activation keyboard, disabled, ARIA relationship, and source-backed geometry contracts while making Vue the sole DOM-state owner.
- Prove reactive item/selection changes, stable server rendering and hydration, remount cleanup, consumer integration, accessibility, focused visuals, and content stress through the component completion gate.
- Keep routing, persistence, overflow policy, lazy loading, asynchronous panel data, and new visual values outside this change.

## Capabilities

### New Capabilities

- `adapters/vue-tabs`: Controlled Vue Tabs rendering, selection/focus behavior, content seams, SSR lifecycle, and source-backed variants.

### Modified Capabilities

None.

## Impact

This is additive to the private `@shlz/vue` package and its existing Vue consumer/test surfaces. It reuses `@shlz/styles` Tabs classes and the framework-neutral Tabs behavior contract but does not instantiate `TabsController`, change core Tabs behavior/styles, add dependencies, publish a package, or modify the authoritative source. Invalid item sets become explicit adapter errors rather than ambiguous DOM.
