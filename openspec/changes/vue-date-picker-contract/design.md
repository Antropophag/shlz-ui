## Context

`packages/behaviors/src/date-picker.ts` composes Date Field, Calendar and Popover. It replaces host children, owns hidden ISO inputs and has no whole-value setter. Its form reset restores constructor state without a picker change. `calendar-grid.ts` manages row/cell disclosures, not dates. These are repository facts, not visual decisions.

## Goals / Non-Goals

Resolve V38 model, notification, coexistence and hydration ownership. No V39 implementation, new core behavior, visual claims or Vue component gate.

## Decisions

- Mirror the core options union with required `modelValue` instead of `value`; require stable unique host id and immutable mode per mount. Use immutable, ordered range replacements, not Date objects or localized model text. Keep names, labels, locale, constraints and display policy in core. Parent supplies valid shapes; remount to change mode.
- Use one `update:modelValue` request per own picker commit, not a second Vue change stream. Unlike a provisional calendar click, a valid single range endpoint can emit null. Preserve that local edit when the parent remains null so typing the second endpoint works. A partial hidden endpoint can therefore submit independently; applications needing atomic ranges must validate completeness before submission.
- Compare by endpoints after Vue flush. Preserve accepted core state; rebuild on divergence because setting a field alone leaves the private committed snapshot stale. Replacement can close the popover, lose focus and change reset defaults. Native reset is not a Vue update: V39 must reconcile to current props after native reset and cover focus, forms, reactive policies, accessibility and lifecycle before its own gate. The probe exercises value replacement only.
- Hydrate an empty stable host, not Vue-owned copies of imperatively generated fields. This deliberately provides no date control or form submission before client mount. Keep Grid optional and separate: an application may filter its own table from accepted values, never translate disclosure IDs into dates. Coexistence allows ordinary outside-click dismissal; independence concerns models and requests, not popover visibility.
