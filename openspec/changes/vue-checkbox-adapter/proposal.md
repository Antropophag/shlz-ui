## Why

Issue #92 V06 needs a reusable Vue choice control. The framework-neutral Checkbox primitive already owns source-backed appearance and native semantics, but Vue consumers otherwise repeat checked-model, label, indeterminate-property and form wiring.

## What Changes

- Export `ShlzCheckbox` from `@shlz/vue` with a required boolean model and visible label, optional indeterminate presentation, source-backed sizes, native checkbox attributes and an exposed native element.
- Add an application-owned agreement choice to the Vue consumer and cover reactive updates, pointer/Space changes, native events, form/reset behavior, SSR and hydration.
- Record Vue Checkbox occurrences and independent completion evidence without changing core styles or behavior.

## Capabilities

### New Capabilities

- `adapters/vue-checkbox`: Controlled boolean choice using the existing native SHLZ Checkbox composition.

### Modified Capabilities

## Impact

Additive to the private Vue package; depends on Vue 3.5 and `@shlz/styles`. The main risks are duplicate model publication, checked/property drift, indeterminate hydration timing, lost native events and accidental form-policy ownership. No core CSS change, tri-state model, group controller, validation composition, release or package publication.
