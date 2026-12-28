## Context

The source stroke is 1.5 in a 24-unit viewBox. At 16px it hits a renderer hairline threshold. The draft already probes the cross; a guard is needed on the export boundary.

## Goals / Non-Goals

Restore diagonal coverage with no migration. No consumer CSS, path rewriting or standalone changes.

## Decisions

The sprite generator owns a variant allowlist shared by aliases. Use 1.501, the smallest tested working width, not a token. `geometricPrecision` did not restore coverage. A global increase would affect unrelated icons.

## Risks / Trade-offs

The correction applies at all sizes. Compare 16/20/24 at DPR 1 and 2, verify export scope and exact standalone bytes. Future rasterizers may not need the exception; remove it only if the browser regression remains green.
