## Why

At 16px and DPR 1, exact single-pixel diagonal strokes lose neighboring pixel coverage in Chromium and Firefox (#135).

## What Changes

Bound a sprite-only raster correction for close, check and directional arrows. Preserve source paths and untouched exports.

## Capabilities

### New Capabilities

- `foundations/icon-raster`: constrain diagonal coverage and sprite divergence.

### Modified Capabilities

None in living specs.

## Impact

`@shlz/icons` sprite consumers only. No naming, framework, dependency or standalone SVG change.
