## Why

Issue #92 V07 needs native single selection with Vue state. Checkbox booleans cannot represent a same-name group's selected value.

## What Changes

- Add typed `ShlzRadio` and exercise a delivery preference form with SSR and keyboard navigation.

## Capabilities

### New Capabilities

- `adapters/vue-radio`: controlled native radio options for an application-owned group.

### Modified Capabilities

## Impact

Additive to the private Vue package and its consumer, using existing choice CSS. No new group controller, core changes, validation UI or release. Prevent duplicate updates and mismatched server selection.
