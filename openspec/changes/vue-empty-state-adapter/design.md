## Context

The framework-neutral Empty State is already a CSS/markup module with optional visual, title, description, and actions regions. Its authority is the original `UI Kit – Basic elements.zip`: `Empty-Simple` (220×67), `Empty-Customize` (159×137), and `Empty-Basic` (167×262). Repository decisions already replace low-contrast supporting text and treat source action widths as minima. The Vue package has no Empty State export, while its established seam uses typed modules, SSR-safe render functions, native attribute forwarding, exposed element handles, packed-consumer tests, and a shared Vue consumer.

## Goals / Non-Goals

**Goals:** Define a small Vue interface that maps named content regions onto the existing framework-neutral markup, preserves native semantics, supports matching-input SSR/hydration, and is testable entirely through its public interface.

**Non-Goals:** No core CSS redesign, built-in illustrations or copy, default action, empty-data detection, loading/error/retry model, live announcement, controller, v-model, component event, Nuxt module, publication, or consumer migration.

## Decisions

### One presentation module with four variants

Export `ShlzEmptyState` with `variant?: "fluid" | "simple" | "customize" | "basic"`, defaulting to `fluid`. The root is a `div` with `shlz-empty-state`; only a non-fluid selection adds `shlz-empty-state--<variant>`. This keeps the adapter at the existing style seam instead of duplicating four shallow modules. Separate variant modules were rejected because they would repeat the same regions and fragment evidence. Automatic variant selection from slot presence was rejected because content shape does not establish source geometry.

### Named slots are the content interface

Expose only `visual`, `title`, `description`, and `actions` slots; do not expose a default slot or parallel string props. Each present slot gets the established region wrapper and absent slots create no wrapper. Named slots preserve the core composition, allow localized/rich Vue content, and let nested `ShlzButton` or `ShlzLink` retain their own interfaces. Parallel props and slots were rejected because precedence rules would enlarge the caller interface without adding capability.

The public types are:

```ts
export type EmptyStateVariant = "fluid" | "simple" | "customize" | "basic";
export type EmptyStateHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface EmptyStateProps extends HTMLAttributes {
  variant?: EmptyStateVariant;
  headingLevel?: EmptyStateHeadingLevel;
  visualLabel?: string;
}

export interface EmptyStateSlots {
  visual?: () => VNode[];
  title?: () => VNode[];
  description?: () => VNode[];
  actions?: () => VNode[];
}

export interface EmptyStateHandle {
  readonly element: HTMLDivElement | null;
}
```

The implementation signature SHALL preserve these props, named slots, and handle in the packed declarations. Native div attributes and listeners fall through to the root. The adapter declares no emits.

### Semantic wrappers, with explicit visual naming

`headingLevel` defaults to 2 and selects `h2` through `h6` for the title; the description uses `p`; actions use `div`. The root receives no implicit region, status, alert, or live semantics because surrounding page structure and announcement policy are application-owned.

The visual wrapper is `aria-hidden="true"` by default. A trimmed nonblank `visualLabel` changes it to `role="img"` with `aria-label`. Consumers must keep slotted SVG/img content decorative in that mode, preventing duplicate names. A polymorphic raw tag prop and consumer-supplied heading VNode were rejected because they weaken type and semantic guarantees.

### Source fidelity and stress have different fixtures

Canonical short content proves the fixed Simple, Customize, and Basic source compositions. Long localized title/description, narrow width, and 200 percent text prove the existing fluid composition; fixed source frames are not redefined as responsive layouts. Existing contrast and localized-action decisions remain regression dependencies, not new design authority.

### Evidence closes the public seam

Before implementation, add failing packed type/SSR oracle cases for the closed variant, heading-level, visual-mode, and region-presence sets. Browser evidence covers SSR root retention, reactive replacement, absence of stale wrappers, single nested-action activation, accessible naming, exact source geometry, fluid narrow/content stress, and mount/unmount. Add stable Vue audit IDs, classify all new occurrences, and update the Empty State manifest without re-certifying unrelated nested modules.

## Risks / Trade-offs

- **[Slots can return empty fragments while technically present]** → Normalize rendered slot output and omit a region when it has no renderable nodes; cover removal/reactive replacement.
- **[A named visual can contain an independently named descendant]** → Document decorative descendants and assert a single accessible image in the consumer fixture.
- **[Fixed source variants can clip arbitrary long content]** → Use canonical short content for source fidelity and reserve long/narrow stress for `fluid`; do not invent responsive behavior.
- **[Forwarded click listeners may make a div behave like an unlabeled control]** → The module adds no interaction semantics or emits; documentation directs actions into the `actions` slot and review checks the consumer fixture.
- **[Hydration can diverge when slot presence changes between server and client]** → SSR tests use identical initial inputs and reactive changes only after hydration.

## Migration Plan

This is additive to a private package. Add the module/export and evidence in one PR; existing consumers remain unchanged. Rollback removes the new export, Vue consumer occurrence, and its evidence without changing the framework-neutral Empty State.
