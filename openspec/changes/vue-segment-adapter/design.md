## Context

`Segment.svg` directly records Segmented-Group and Segmented-Item matrices: 26/33/41px group heights, 18/25/33px item heights, a 4px shell inset, text-only and leading-icon forms, and selected, unselected, and disabled item paint without a selected-disabled source combination. The verified framework-neutral contract in `docs/components/segment.md` deliberately implements value selection as a native `fieldset` containing same-name radios; `packages/styles/components/segment.css` derives selection, focus, and disabled presentation from each input and its adjacent label. No behavior controller is involved. The current Vue package has controlled field adapters and SSR consumer infrastructure but no Segment export or Vue Segment occurrence.

## Goals / Non-Goals

**Goals:** Define a small controlled interface at the Vue seam, preserve browser-owned radio behavior and form semantics, reuse the existing classes and icon package, and make reactive replacement, SSR, lifecycle, accessibility, visual fidelity, and a real consumer independently testable.

**Non-Goals:** A Tabs or navigation interface, commands, multi-selection, deselect-all, automatic initial selection or value repair, option persistence, equal-width layout, responsive overflow/fallback, a Segment controller, arbitrary option markup, new visual values, or npm publication.

## Decisions

### Use one group module rather than composing public `ShlzRadio` instances

`ShlzSegment` owns the required adjacent-sibling markup and group-wide invariants in one module. Its public interface is:

```ts
type SegmentSize = "small" | "medium" | "large";

interface SegmentIcon {
  name: IconName;
  spriteUrl: string;
}

interface SegmentOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: SegmentIcon;
}

type SegmentProps = Omit<
  FieldsetHTMLAttributes,
  "disabled" | "form" | "name" | "onInput" | "onChange"
> & {
  label: string;
  name: string;
  options: readonly [SegmentOption, ...SegmentOption[]];
  modelValue: string | null;
  size?: SegmentSize;
  disabled?: boolean;
  required?: boolean;
  form?: string;
  "onUpdate:modelValue"?: (value: string) => void;
  onInput?: (event: Event) => void;
  onChange?: (event: Event) => void;
};

interface SegmentHandle {
  readonly element: HTMLFieldSetElement | null;
}
```

The adapter validates nonblank group and option labels/names/values and unique option values at runtime for untyped callers. A structured option sequence is preferred over default or per-option slots because the adapter must consistently bind radio identity, disabled state, decorative icons, reactive replacement, and packed types. Reusing `ShlzRadio` was rejected because its label markup and standalone styling are a different external seam and would expose internal composition instead of deepening Segment.

### Keep the selected value controlled and let native radios execute interaction

Each input's checked state is derived from `modelValue`. A change handler emits only when its input is checked; the parent updates `modelValue`. If the value is `null`, unknown, or removed with an option update, the group renders unchecked and emits nothing until user interaction. This makes application ownership explicit and avoids silent correction loops. Same-name radios preserve browser mutual exclusion, Arrow/Space handling, native `input`/`change`, constraint validation, and form data. Group listeners are attached to the fieldset so bubbled native events remain available; the adapter does not synthesize duplicates.

The `required` and explicit `form` properties are copied to each radio. Group `disabled` uses the native fieldset and each option may additionally disable its radio. Other fieldset attributes, including `id`, classes, styles, data attributes, and accessible description references, remain on the root. The root handle follows existing package conventions without exposing an internal input collection.

### Reuse the established visual and icon contracts

The implementation emits the documented fieldset/legend/label/input/span structure and maps sizes to the existing default, `--sm`, and `--lg` classes. Optional icons render through the existing `@shlz/icons` sprite contract with `shlz-segment__icon`, `aria-hidden="true"`, and `focusable="false"`; the visible option label remains the only option name. A per-option `{name, spriteUrl}` keeps assets application-owned and avoids a new provider or global sprite setting. Arbitrary slots were rejected because they could break the adjacent-sibling or single-name contracts.

### Treat SSR and lifecycle as properties of the same interface

Rendering is property-driven and creates no module-global IDs, DOM queries, or listeners outside Vue's render/event lifecycle. The consumer fixture server-renders and hydrates a selected icon group, then replaces options/value and unmounts/remounts it. This proves server-safe import, stable markup, absence of stale state, and handler cardinality without introducing a controller.

### Evidence follows the component completion gate

Implementation starts with one symmetric packed type/SSR oracle against baseline and candidate. Focused browser coverage separately proves pointer, Space, Arrow, disabled and required/form behavior; exact native/model event counts; reactive option/value replacement; hydration and remount; real focus/selection paint; the three-size text/icon visual matrix; and narrow/long-label stress. A Vue consumer composition owns period selection and exposes one audit root. The change updates the Vue Segment manifest/census and shared occurrence guard while treating the already verified framework-neutral Segment evidence as a regression dependency, not as proof of the new adapter.

## Risks / Trade-offs

- [Controlled properties are not updated synchronously by a consumer] → tests assert native events separately from the eventual rendered controlled value and document parent ownership.
- [Dynamic options remove the selected value] → render no checked radio and emit no corrective event; the consumer decides the replacement.
- [Browser radio Arrow behavior varies at disabled edges] → assert the supported Chromium path in focused runtime evidence and preserve native behavior rather than adding a cross-browser controller; existing cross-browser smoke remains a regression check.
- [Long labels cannot satisfy every narrow layout] → prove the existing bounded content-stress behavior and make no new wrap, scroll, or fallback promise.
- [Option icons add asset failures] → keep URL/fallback policy consumer-owned and validate the packed icon descriptor; no automatic recovery is introduced.

## Migration Plan

The export is additive. Build and pack `@shlz/vue`, validate an isolated packed consumer, add the bounded consumer/audit occurrence, and leave all existing HTML/CSS Segment usage unchanged. Rollback removes the new export, Vue fixture, and adapter-specific evidence without changing the framework-neutral Segment contract.
