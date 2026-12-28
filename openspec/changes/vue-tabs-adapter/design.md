## Context

`shlz-design-source/raw/svg/Tabs.svg` is authoritative for three distinct visual families: underline has four 61px state variants, pill has four 40px state variants, and boxed has six 39px Select/State variants. `packages/styles/components/tabs.css` transfers their paint and geometry. `packages/behaviors/src/tabs.ts` owns automatic activation for framework-neutral DOM by mutating ARIA, tabindex, and panel visibility. Vue adapters are optional, controlled, SSR-safe modules in `packages/vue`; the Vue consumer already provides hydration and mount/unmount evidence.

## Goals / Non-Goals

**Goals:** Define a small controlled interface that hides ARIA relationship generation and keyboard behavior, keeps Vue as the only renderer, reuses source-backed classes, and exposes enough scoped content for real consumers.

**Non-Goals:** Do not change `TabsController`, Tabs CSS, source assets, route state, persistence, async/lazy panels, vertical orientation, overflow controls, icon policy, or package publication. Do not promise arbitrary invalid runtime inputs or synthesize missing boxed source combinations.

## Decisions

### Vue owns the DOM state

`ShlzTabs` will implement the established automatic-activation contract declaratively and will not instantiate `TabsController`. Both Vue and the controller would otherwise write `aria-selected`, `tabindex`, `hidden`, focus, and listeners at the same seam. Reimplementing the small established behavior inside the adapter produces one owner and deterministic SSR. The alternative—mounting the controller after hydration—was rejected because prop updates could overwrite controller mutations and teardown would become timing-dependent.

### Controlled identity interface

The public surface is:

```ts
type TabsVariant = "underline" | "pill" | "boxed";
interface TabsItem {
  id: string;
  label: string;
  disabled?: boolean;
}
type TabsProps = HTMLAttributes & {
  items: readonly TabsItem[];
  modelValue: string;
  ariaLabel: string;
  variant?: TabsVariant;
  "onUpdate:modelValue"?: (id: string) => void;
};
interface TabsHandle {
  readonly element: HTMLElement | null;
}
```

The `tab` slot and default slot receive `{ item, selected }`. `label` is both the fallback tab text and stable accessible name, so custom visual label content cannot erase naming. The parent owns selection and panel data; the adapter emits requests only. A single items collection is deeper than coordinating separate tab and panel child modules, and makes uniqueness, ordering, disabled navigation, and relationships locally verifiable. Compound `ShlzTab`/`ShlzTabPanel` children were rejected because registration order and SSR identity broaden the interface and create more invalid compositions.

### Fail closed on invalid controlled state

Every render validates a nonempty collection, nonblank unique item ids and labels, at least one enabled item, and an enabled selected identity. Invalid input throws `TypeError`. Silent fallback would display a selection the application did not own; automatic corrective emits during render/watch would add SSR and event-loop ambiguity. Applications must update items and `modelValue` atomically.

### Stable internal relationships

Use Vue's SSR-stable instance id plus each item id encoded into an internal token to generate tab/panel ids; key nodes by item id. Do not expose caller-controlled DOM ids per item or use document-global queries. The root receives fallthrough native attributes/listeners after adapter-owned class composition, and the exposed handle references only the root. Panels remain mounted and use `hidden`, matching the core contract and preserving local child state; lazy mounting is outside scope.

### Keyboard and event rules

Native buttons provide click, focus, and disabled semantics. Arrow Left/Right, Home, and End search the current enabled items, focus the destination button, and emit one update only when its id differs from `modelValue`. Prop-driven selection changes update ARIA/tabindex/hidden without moving focus or emitting. Vue listeners are attached through render output, so unmount removes ownership without a separate controller lifecycle.

### Evidence and ownership

Implementation targets are `packages/vue/src/tabs.ts` and the package barrel/docs; the consumer gains one live controlled composition plus a three-family fixture. Packed type and SSR oracles cover exports, invalid inputs, escaped content, deterministic ids, and hydration. A focused Playwright spec covers occurrence guard, pointer/keyboard behavior, disabled cases, reactive replacement, remounts, accessible relationships, actual state paint, geometry, and 320px content stress. The Vue Tabs manifest remains independent from the verified core Tabs manifest and records exact observed roots and any limitations.

## Risks / Trade-offs

- [Core and adapter keyboard behavior can drift] → Reuse the same observable cases and keep a focused regression comparison; any contract change must update both normative surfaces deliberately.
- [Encoded item identities can collide] → Use a collision-free encoding rather than lossy character replacement and test punctuation/Cyrillic ids.
- [Controlled parent does not immediately accept an emitted update] → ARIA remains on `modelValue`; tests assert no optimistic mutation, making ownership explicit.
- [All panels remain mounted] → Document the behavior; consumers that require lazy data/loading own it outside this adapter.
- [Long tabs may overflow] → Exercise narrow content but preserve the existing consumer-owned overflow limitation rather than inventing responsive behavior.
