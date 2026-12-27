## Why

The #135 pilot restored Close but a catalog comparison still finds severe 16px staircases on vertical chevrons, links and Edit and excess ink on six-dot handles in WebKit.

## What Changes

Extend the pilot's bounded sprite correction to seven measured variants. Explain existing CSS and Vue sizing; do not introduce new props, tokens or global rounding.

## Capabilities

### New Capabilities

- `foundations/icon-detail`: supplemental raster exceptions and small-icon sizing.

### Modified Capabilities

None in living specs. This extends the earlier `smooth-icon-diagonals` pilot boundary.

## Impact

Sprite consumers only. Existing names, paths, standalone exports and fallback sizing remain compatible. No new dependencies. Rendering may vary with the engine.
