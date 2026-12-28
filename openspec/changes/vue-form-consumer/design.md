## Context

The existing Vue SSR application hosts independent live compositions. Reuse its scope and public controls, with no visual overrides to their source contracts (Buttons.svg, Select.svg and the Input export in UI Kit – Basic elements.zip).

## Decisions

Keep refs per request. A routing button toggles the optional destination, retaining the draft across unmount. Refresh replaces the available destinations and selects a valid default. Capture successful controls via FormData; cancel navigation and default reset so the application restores the complete initial draft. Display only the latest local submission.

## Risks

Detached Select controllers must not affect remount. Test keyboard operation and retained SSR nodes, including narrow layouts with long labels. This is consumer proof, not a component status promotion.
