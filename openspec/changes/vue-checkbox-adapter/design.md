## Context

Issue #92 delegates Vue adapter API choices and makes V04 field conventions available where applicable. `docs/components/checkbox.md` owns the native composition. `shlz-design-source/raw/svg/Checkbox.svg` contains the 20px and 16px visual matrices. The source establishes appearance, not Vue model ownership, group policy or a third submitted value.

## Goals / Non-Goals

**Goals:** Reuse the native checkbox composition; provide controlled boolean selection; preserve native label, keyboard, event and form behavior; expose the indeterminate DOM property without turning it into model state; remain server-safe; prove narrow and long-label use.

**Non-Goals:** No core choice abstraction or CSS change, uncontrolled default, array/set v-model, true/false-value mapping, tri-state model, validation message, group controller, parent/child aggregation, switch behavior or publication.

## Decisions

- Export `ShlzCheckbox` with required nonblank visible `label`, required boolean `modelValue`, optional `indeterminate`, and `size` values `large` (20px, default) and `medium` (16px). Render `label.shlz-choice`, one native `input.shlz-checkbox[type=checkbox]`, and label text.
- Route consumer `class` and `style` to the wrapping label. Forward other native checkbox attributes and listeners to the input while reserving `type`, `checked`, accessible naming and `indeterminate` ownership. A component ref exposes the native `element`.
- Use native `change` as the single model publication seam. Browser `input` and `change` listeners still receive their original events once. Parent model replacement changes `checked` without synthetic events. Pointer label activation and Space remain browser-owned.
- Apply `indeterminate` as a DOM property after mount and on updates. It is an independent visual/accessibility presentation prop, never a third boolean model or submitted value. Server markup remains deterministic because the property has no HTML serialization.
- The application owns initial/reset values, validation, related-choice grouping and selection policy. The consumer prevents reset and restores its initial boolean model.

## Risks / Trade-offs

- A required string label deliberately excludes custom rich label slots in this narrow adapter slice; native attrs still allow group composition outside the adapter.
- `indeterminate` cannot appear in SSR HTML, so hydration evidence must prove it is applied after mount without replacing the input.
- Programmatic `.click()` and browser keyboard automation prove native behavior but do not replace assistive-technology testing already owned by the core Checkbox audit.
