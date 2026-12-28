## Context

See `proposal.md` for motivation. `shlz-design-source/raw/svg/Pagination.svg` is the authoritative source: it defines the 20 exported 40×40 `Pagination Btn` variants and a separate standalone composition. `Pagination (1).svg` and `Pagination (2).svg` are supporting references. The production contract in `docs/components/pagination.md` and `packages/styles/components/pagination.css` uses a named native `nav`/`ul`, native destination links, exactly one current link, hidden ellipses, and non-link disabled directions. There is no behavior controller, router, page generator, or data interface. Existing Vue adapters are SSR-safe and the Vue consumer is the required real-consumer seam.

## Goals / Non-Goals

**Goals:** Keep the interface small while centralizing invariant Pagination markup, accessibility, icon use, reactive rendering, SSR behavior, and event typing. Preserve ordinary browser navigation and make application ownership explicit.

**Non-Goals:** No totals-to-pages calculation, windowing algorithm, router integration, fetching, result cache, page-size selector, loading/error handling, compact mode, controller, scoped slot markup override, or new design value.

## Decisions

### Use an already-formed discriminated page model

Export these public types with `ShlzPagination`:

```ts
type PaginationPageValue = string | number;

type PaginationItem =
  | { kind: "page"; value: PaginationPageValue; href: string; label?: string }
  | { kind: "ellipsis"; key: string };

type PaginationDirection =
  { href: string; label: string } | { href: null; unavailableLabel: string };

interface PaginationProps {
  label: string;
  spriteUrl: string;
  current: PaginationPageValue;
  items: readonly PaginationItem[];
  previous: PaginationDirection;
  next: PaginationDirection;
}
```

`label`, direction labels, URLs, item order, ellipsis placement, and current value are application data. Page visible text is `String(value)`; optional `label` supplies a more descriptive anchor accessible name without changing visible content. Ellipsis `key` is required because a window may contain two indistinguishable ellipses and Vue needs stable identity. Numeric and string values compare without coercion so the public model stays predictable. Development validation warns on blank required strings, duplicate item keys/values, or a current value that does not match exactly one page; the contract does not silently synthesize or repair application state.

Alternatives rejected: `totalPages`/`siblingCount` would make the adapter own a policy absent from core; arbitrary item slots would expose invariant markup and permit inaccessible replacements; separate `pages` plus ellipsis indices makes ordering more complex for callers; button-based pages discard the core URL contract.

### Generate semantic markup and use the existing icon module internally

The root is `nav.shlz-pagination`, containing `ul.shlz-pagination__list` and one `li` for previous, each supplied item, and next. Page and available direction anchors use `.shlz-pagination__item`; the matching page receives `aria-current="page"`. Ellipses use the existing ellipsis classes and `aria-hidden`. Unavailable directions are spans with the disabled class, `aria-disabled`, a decorative arrow, and `shlz-visually-hidden` text. `ShlzIcon` renders `arrow-left-md`/`arrow-right-md` from the required `spriteUrl`; callers do not choose icons.

The component exposes `PaginationHandle.element: HTMLElement | null` for the root navigation element. Native/root attributes are restricted to `id`, `class`, `style`, and `data-*`; the required `label` remains the single owned `aria-label`. There are no content slots because substituting list/link markup would dissolve the adapter seam.

Alternative rejected: accepting raw icon URLs repeats V03’s icon contract and makes asset selection caller-owned even though arrow identity is invariant.

### Emit observation with the original native event

Each available anchor attaches one handler that emits:

```ts
type PaginationNavigate =
  | {
      kind: "page";
      value: PaginationPageValue;
      href: string;
      event: MouseEvent;
    }
  | { kind: "previous" | "next"; href: string; event: MouseEvent };
```

The Vue event is `navigate`. The adapter never calls `preventDefault`; a consumer that intentionally integrates a client router may call `payload.event.preventDefault()`. This preserves ordinary, target, reload, copy/open, and modifier-click behavior by default while giving Vue applications one typed observation seam. Disabled directions and ellipses have no handler.

Alternatives rejected: emitting only a page number cannot represent directions or the native cancellation decision; emitting a synthetic command would make navigation library-owned; individual callbacks on every item spread the interface across application data.

### Keep rendering stateless and deterministic

Rendering is a pure projection of props. The adapter creates no controller and accesses no `window` or `document`, so imports and SSR remain safe. Vue owns listener replacement and teardown. Matching server/client props produce the same ordered keyed tree. Reactive replacement covers current page, windows, destinations, labels, and available/unavailable directions.

## Risks / Trade-offs

- [Invalid runtime data can violate the exactly-one-current precondition despite TypeScript] → development warnings plus packed type tests and browser assertions cover the supported contract; no hidden correction policy is introduced.
- [Consumers may cancel native navigation and accidentally create router-specific behavior] → the event exposes the original event deliberately, documentation states the default contract, and browser tests prove uncancelled normal and modifier clicks.
- [A large caller-supplied window can wrap into many rows] → preserve the core wrapping behavior and test narrow stress; window reduction remains application-owned.
- [The source-backed default text contrast finding remains documented] → reuse the verified core styles unchanged and do not silently recolor in the Vue adapter.

## Migration Plan

This is an additive export in a private package. Implement type/SSR checks first, then the adapter, consumer fixture, audit census/manifest updates, and focused browser/visual evidence. Existing HTML/PHP Pagination and Vue exports remain unchanged. Rollback removes the new export and its isolated consumer/evidence additions without data migration.
