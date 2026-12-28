## Why

Issue #92 V20 needs a Vue Pagination seam that reuses the verified framework-neutral native-link contract without making `@shlz/vue` responsible for routing, page-window generation, or result state. A typed adapter lets Vue consumers render application-owned destinations reactively while retaining native navigation and accessibility.

## What Changes

- Export a typed `ShlzPagination` whose application-supplied page window, current page, direction availability, labels, and URLs render as the existing Pagination markup.
- Preserve native anchor behavior and expose navigation attempts with their original `MouseEvent` so a consumer may observe or deliberately intercept navigation.
- Prove server rendering/hydration, reactive boundary changes, native keyboard/modifier behavior, source-backed geometry, narrow wrapping, and a real Vue consumer.
- Keep page totals, window calculation, routing, fetching, loading/error state, page-size controls, and npm publication outside this change.

## Capabilities

### New Capabilities

- `adapters/vue-pagination`: Render an application-owned, accessible Pagination window through Vue while preserving the core native-link contract.

### Modified Capabilities

None.

## Impact

The change is additive to the private `@shlz/vue` package and its existing Vue consumer and evidence surfaces. It depends on `@shlz/styles`, the public SHLZ icon sprite contract, and the verified core Pagination contract; it adds no controller, router dependency, generated page model, new visual values, or core-runtime framework dependency. The authoritative source remains `shlz-design-source/raw/svg/Pagination.svg`, unchanged.
