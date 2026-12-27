## Context

V07 follows the choice conventions of V06. `Radio.svg` shows an 18.5px ring with 1.5px stroke, a 5px radius dot, selected #253D98 and disabled selected #7383BE. Existing choice CSS implements a 20px control and focus outline.

## Goals / Non-Goals

**Goals:** Native exclusivity, browser keyboard handling, stable controlled selection and SSR.

**Non-Goals:** No separate group component, custom focus manager, object values, new variants or core styling.

## Decisions

Use one `ShlzRadio` per option instead of an options-array widget. The parent owns a string or null model, unique values, same-name grouping, reset policy and accessible fieldset. Use strict equality and native change on the newly checked option only. Preserve native listeners; class and style belong to the wrapper. Follow Checkbox's public handle and label conventions. No migration is needed.

## Risks / Trade-offs

A mismatched name or duplicate value breaks native grouping; document the consumer invariant. Verify types and server output in a packed consumer, then test independent hydrated groups, real focus, selection, form data, disabled paints and narrow Cyrillic labels in Chromium.
