## Purpose

Preserve antialiasing of small diagonal sprite strokes without changing standalone source exports.

## ADDED Requirements

### Requirement: Bounded hairline correction

The library SHALL retain authored paths, colors, viewBoxes and standalone SVG bytes. Only the sprite versions of Close, Check and four cardinal Arrow strokes and their aliases MAY increase 1.5-unit widths by at most 0.001 units.

#### Scenario: Small cross

- **WHEN** a consumer renders the close symbol at 16 CSS px on a white background at DPR 1 in supported Chromium
- **THEN** the black diagonal has intermediate coverage on neighboring pixels away from its caps and intersection

#### Scenario: Unaffected graphics

- **WHEN** the library emits a standalone SVG or an unrelated sprite symbol
- **THEN** no raster width adjustment is applied
