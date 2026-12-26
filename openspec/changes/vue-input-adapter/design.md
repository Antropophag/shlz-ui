## Context

Issue #92 delegates Vue interface choices. `docs/components/input.md` owns the native field composition. The 21 original SVGs under `components/Input/variants/` in `shlz-design-source/raw/svg/UI Kit – Basic elements.zip` include default 222×40 and 222×32 controls (radii 20 and 16), hover fill #EEF0F4 and focused border #253D98. These are geometry and paint observations, not proof of behavior. The separate Input Number sheet is not the text Input authority.

## Goals / Non-Goals

**Goals:** Preserve the Draft form workflow and offer typed Vue string editing, accessible errors, stable SSR and native focus using existing CSS.

**Non-Goals:** No new field abstraction, core behavior, automatic validation, uncontrolled default, model modifiers, numeric types, Advanced controls or publication.

## Decisions

- Use a controlled string `v-model` rather than a second mutable value. Keep the native input node stable. Forward native events directly rather than re-emitting them. Defer model publication during composition and guard against duplicate final input. Test both commit sequences and an unrelated parent render while composing.
- Use the existing `label.shlz-field` shell, label span, control and optional secondary row. Generate stable label and error IDs with Vue `useId` unconditionally per instance. Use `aria-labelledby` for the label span so the nested error does not enter the name. Preserve the consumer input ID and merge `aria-describedby` tokens. Empty error text removes only adapter-owned error semantics.
- Route class and style to the field shell; route name, constraints, autocomplete, readonly, disabled, native listeners and other input attributes to the input. Reserve model value, size and naming for the adapter. Expose `element` like Button. The consumer handles reset by preventing the native default and restoring its initial model; do not install global form listeners.

## Risks / Trade-offs

- Test IME commit and cursor stability, native change timing and form reset in the Vue consumer. Keep existing Button keyboard and reset assertions intact.
- Verify package declarations and SSR outside the workspace. Check multiple field IDs and DOM identity through hydration. Compare actual focus/hover geometry and paint with original SVGs and the documented accessible text policy, including narrow layouts, Cyrillic and long values. Audit Vue Input independently from the core Input.
