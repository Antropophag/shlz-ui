## Context

The authoritative `Tag.svg` Component Set `785:48349` contains only Filled and Stroke variants at 111×30. `docs/components/tag.md` and `packages/styles/components/tag.css` deliberately translate that source into a content-width, display-only `span.shlz-tag` with default filled and `.shlz-tag--outlined` presentation. Person Tag is a separate source family with avatar/removal structure. The private `@shlz/vue` package already supplies SSR-safe adapters and the consumer, packed-package oracle, Playwright project, audit manifests, and occurrence guard provide established integration seams.

## Goals / Non-Goals

**Goals:** Define a deep Vue module whose small interface selects only the two authoritative presentations, hides class composition and attr filtering, preserves reactive/SSR behavior, and earns an independent component gate.

**Non-Goals:** No Person Tag composition; icon or remove slots; selected, removable, disabled, semantic-color, clickable, keyboard, navigation, truncation, tooltip, or controller behavior; no CSS/source changes; no npm publication; no claim that generic Tag or Person Tag evidence completes Vue Tag.

## Decisions

### 1. Keep the public interface closed and presentation-only

Export exactly:

```ts
export type TagVariant = "filled" | "outlined";

export type TagProps = {
  variant?: TagVariant;
  id?: string;
  class?: HTMLAttributes["class"];
  style?: HTMLAttributes["style"];
} & { [key: `data-${string}`]: unknown };

export const ShlzTag: /* Vue component accepting TagProps and a default slot */;
```

`variant` defaults to `filled`; content comes from the default slot. The module renders one `span` and owns the mapping from `filled` to `.shlz-tag` and `outlined` to `.shlz-tag.shlz-tag--outlined`. It filters `$attrs` to `id`, `class`, `style`, and `data-*`, including at runtime. This keeps roles, tabindex, listeners, ARIA control state, and native action attributes outside the interface. Alternative native-attribute fallthrough was rejected because it would make a shallow wrapper and contradict the established non-interactive contract. A text prop was rejected because it adds no leverage over the normal Vue content seam and is less composable for localized text.

The default slot is intentionally content-only in the behavioral contract: consumers own concise visible text. The adapter does not inspect, truncate, translate, or manufacture a name. TypeScript cannot prove non-empty rendered slot text, so browser/consumer evidence covers the supported usage and documentation states the consumer obligation.

### 2. Add a dedicated module without a new core seam

Place implementation in `packages/vue/src/tag.ts` and re-export `ShlzTag`, `TagProps`, and `TagVariant` from `packages/vue/src/index.ts`. Reuse the existing stylesheet peer dependency; do not introduce a controller, dependency, shared abstraction, or core CSS change. The deletion test is satisfied because removing this module would redistribute variant mapping, safe attr filtering, SSR typing, and evidence obligations across Vue callers.

### 3. Use a focused real-consumer composition

Add a small Tag composition under `apps/vue-consumer/` and mount it from the existing root. It contains filled and outlined examples plus one reactive label/variant controlled through the consumer's exposed test seam. Include a long-label/narrow-container fixture without changing global Showcase or generic Tag markup. Every Vue root receives a `vue-tag-*` audit id; diagnostic examples, if any, stay in explicit diagnostic boundaries.

### 4. Prove the interface at each applicable evidence level

- Source integrity: retain exact Filled/Stroke and 30px authority from `Tag.svg`; width 111 is a specimen, not a public fixed width.
- Structural and packed interface: RED/GREEN oracle rejects invalid variants and interaction/action props, verifies exports, root/class mapping, safe attrs, and absence of controller/event surface.
- SSR/hydration and reactive runtime: render both variants without globals, hydrate without warnings/root replacement, update text and variant without stale DOM, repeat mount/unmount, and verify no duplicate handlers (trivially zero).
- Accessibility: visible text is the sole meaning; roots remain spans, unfocusable, and absent from the accessibility tree as controls; untyped role/tabindex/listener attrs are filtered.
- Focused visual: compare computed 30px geometry, padding, radius, border/background, typography, and content-width behavior for both modes against existing core Tag evidence; do not use a page screenshot as sole proof.
- Consumer and stress: exercise the reactive composition, long text and narrow container, and classify all repository-local Vue Tag occurrences.
- Regression: run existing Tag source/browser checks and the relevant Vue/package checks so the new family does not widen generic Tag or Person Tag.

Update `docs/component-audits/vue-tag.json`, the project inventory, and the shared occurrence guard with exact observed counts after implementation. Counts are observations, not acceptance thresholds.

## Risks / Trade-offs

- [Vue templates can pass undeclared attrs at runtime] → disable implicit fallthrough and use an allowlist; verify hostile untyped attrs in SSR and browser tests.
- [A slot can contain empty or rich interactive content despite the intended text contract] → document visible text as consumer-owned, test supported text usage, and do not claim arbitrary VNode content as supported; a future materially different content contract requires OpenSpec re-entry.
- [Existing Tag CSS also contains Person Tag selectors] → target only `.shlz-tag:not(.shlz-person-tag)` semantics and keep audits/census independent.
- [Visual snapshots can overstate behavioral proof] → combine focused computed-style assertions with runtime, accessibility, census, and consumer evidence.

## Migration Plan

This is additive to a private package. Implement test-first on a branch based on the committed planning head, then validate the packed package and consumer before opening a draft PR. Rollback removes the new export, module, consumer composition, focused evidence, and Vue audit entries; no persisted data or framework-agnostic contract requires migration.
