## Context

Issue #92 delegates Vue adapter API choices and makes V04 field conventions the dependency. `docs/components/textarea.md` owns the native composition. `shlz-design-source/raw/svg/Textarea.svg` contains the source matrix across state, filled and counter axes with a 395px by approximately 58px control shell. The source establishes appearance, not model ownership, counting, auto-grow or announcements.

## Goals / Non-Goals

**Goals:** Reuse the native textarea composition; provide controlled multiline string editing; preserve native form, focus, selection, IME and accessibility behavior; remain server-safe; prove long Cyrillic/Latin content and narrow layout.

**Non-Goals:** No core field abstraction or CSS change, uncontrolled default, model modifiers, automatic validation, counter prop, live announcement, auto-grow, rich text, resize contract, persistence or publication.

## Decisions

- Mirror the established `ShlzInput` field contract where semantics genuinely match: required nonblank visible `label`, required string `modelValue`, optional `error`, native attributes/listeners, shell-routed `class`/`style`, stable IDs from unconditional `useId`, and an exposed native `element`.
- Render `label.shlz-field.shlz-field--textarea`, its label span, control span, native `textarea.shlz-textarea`, and an optional linked error row. Preserve consumer `aria-describedby`; adapter-owned error semantics appear only for nonblank errors. No size prop is exposed because the current Textarea contract has one source-backed shell.
- Keep a controlled model while preserving the native node and selection. Publish ordinary native input values once. During composition, forward native events but defer model publication until composition ends, suppressing either browser ordering of the final duplicate input. Parent replacements update display without synthetic events.
- Forward native form attributes including `name`, `form`, `maxlength`, `readonly`, `disabled`, `required`, `autocomplete`, `rows` and `wrap`. The application owns validation, reset values, counters and submission policy. The consumer prevents native reset and restores its initial comment model.
- Add a distinct comment field to the existing Vue consumer rather than replacing or weakening the V04 Draft scenario. Hydration must retain textarea nodes and unique label/error references.

## Risks / Trade-offs

- Input and Textarea share one internal generic controlled-text editing helper for IME ordering and duplicate suppression. Their public components and native compositions remain separate, so the established Input contract does not widen.
- Browser-dispatched composition events prove adapter ordering but do not automate a real operating-system IME.
- The source shell clips resized content; the adapter forwards native attributes but does not promise resize or auto-grow behavior.
