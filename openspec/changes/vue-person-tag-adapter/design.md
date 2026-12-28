## Context

Tag.svg at y=672.5/742.5 shows 193/213×30 outlined specimens with 24px portraits. Width follows content per the existing Person Tag contract.

## Goals / Non-Goals

Reuse tag.css and the HTML contract. No selection, lookup, fallback logic, service or automatic removal.

## Decisions

Use distinct spans and decorative img assets as documented, not generic Tag slots, standalone Avatar, sprite Icon or styled Button. Group the optional command inputs to keep the label and icon together. The parent supplies localized names and asset URLs and handles focus after removal.

## Risks / Trade-offs

Blank command inputs hide the action rather than producing an unnamed button. Check narrow Cyrillic ellipsis and focus on real hydrated markup. Rollback removes the additive export and its consumer.

At 160px the existing flex layout reduced the 24px command to its 16px icon width. Prevent shrink only for the direct Person Tag command. The name absorbs pressure; generic Tag and the existing 24px portrait remain unchanged.
