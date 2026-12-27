## Purpose

Preserve detail in small sprite glyphs while retaining consumer-owned sizing and source exports.

## ADDED Requirements

### Requirement: Small detail rasterization

In addition to the `smooth-icon-diagonals` pilot, the sprite MAY increase 1.5-unit strokes by at most 0.001 units only for `chevron-up`, `chevron-down`, `edit`, `link`, `link-interface-3`, `six-dot-grid` and `drag-handle`. The library SHALL preserve standalone bytes, viewBoxes, paths and paint policies.

#### Scenario: Six-dot handles

- **WHEN** a consumer renders a handle at 16 CSS px at DPR 1 in WebKit
- **THEN** all six marks remain distinct without the doubled ink of the original hairline rendering

#### Scenario: Vertical chevrons

- **WHEN** the vertical chevrons render at 16px in Chromium at DPR 1
- **THEN** intermediate edge pixels remain visible along both arms

### Requirement: Consumer sizing

The framework-neutral and Vue hosts SHALL continue to use 1em by default and honor consumer CSS dimensions.

#### Scenario: Explicit size

- **WHEN** a consumer chooses a 16, 20 or 24px square slot
- **THEN** the icon occupies that size without changing its accessible name or viewBox
