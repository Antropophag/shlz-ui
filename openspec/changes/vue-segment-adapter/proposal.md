## Why

Issue #92 V18 needs a Vue single-choice control that preserves the verified native-radio Segment contract without turning value selection into Tabs or a controller-owned state machine.

## What Changes

- Add a typed, controlled `ShlzSegment` export backed by same-name native radios.
- Support the source-backed small, medium and large sizes, disabled options, and optional decorative leading icons.
- Exercise reactive selection and option replacement, native form and keyboard behavior, SSR/hydration, and a real Vue consumer through the component completion gate.
- Keep option data, selected value, persistence, form handling, and responsive placement application-owned.

## Capabilities

### New Capabilities

- `adapters/vue-segment`: Present and update one value from a short visible option set through the existing Segment visual and native-radio contract.

### Modified Capabilities

None.

## Impact

This is additive to the private `@shlz/vue` package and its Vue consumer. It depends on the existing Segment styles, `@shlz/icons` for optional source-backed icons, and the Vue adapter foundation; it does not change framework-neutral HTML/CSS consumers. The change adds public package types and therefore requires packed-consumer compatibility evidence. It does not add navigation, panels, commands, multi-selection, equal-width or overflow behavior, automatic value correction, a behavior controller, package publication, or new design values.
