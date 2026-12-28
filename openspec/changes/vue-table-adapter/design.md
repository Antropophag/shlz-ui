## Context

`Table Cell.svg` (2580×1626, first mask y=671–721) and `Table.svg` (2042×3886, y=545–595) agree with the 50px ordinary cells documented in `docs/components/table-source.md`. Existing Table CSS supplies the 8px insets, bottom divider, accessible production header, hover paint, natural wrapping and local horizontal scroll. Widths in the SVGs are examples, not adapter sizes.

## Goals / Non-Goals

Preserve native table navigation, app-owned Vue keys and nested controls. There is one fluid size. Verify ordinary, hovered, keyboard-focused, changed, empty, long and horizontally overflowing content. No selection, editing, disabled state, fetching, sorting, virtualization, grid navigation, or new styling contract.

## Decisions

- A required meaningful text caption names the table and the focusable scroll region without generated IDs. The always-focusable region is a repository choice: predictable keyboard access without resize observation or hydration differences.
- `head` and default slots supply native rows inside explicit `thead` and `tbody`. Consumers own valid children, header scopes, cell classes and stable keys. Avoid a column schema or cloning VNodes: those would duplicate the platform and complicate keyed identity.
- Forward attributes and listeners to the table, not the region. Reserve role and DOM content overrides to protect native semantics and slots. Expose only the native table. No controller, module state, custom events or shared core changes.

## Risks / Trade-offs

Invalid slot markup can trigger HTML parser repair; document valid row examples and verify hydrated node identity. Very wide content must remain reachable without widening the page. Verify a native control in a retained keyed row, repeated removal and remount, and 320px keyboard scrolling. Rely on explicit app-owned empty content rather than inferring a column count.
