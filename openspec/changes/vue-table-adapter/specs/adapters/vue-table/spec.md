## Purpose

Render native SHLZ tables from Vue without taking ownership of application rows or adding a grid engine.

## ADDED Requirements

### Requirement: Typed native table composition

`@shlz/vue` SHALL export `ShlzTable`, `TableProps`, `TableSlots` and `TableHandle`. The adapter SHALL require a string `caption` and render it as text in a native caption. It SHALL render `head` rows in `thead.shlz-table__head` and default rows in `tbody` inside `table.shlz-table`, even when the body is empty. The caller SHALL supply meaningful caption text, native rows, scoped headings, cells and cell classes.

#### Scenario: Packed consumer

- **WHEN** a consumer imports the packed public surface
- **THEN** declarations accept the named and default row slots and native attributes, reject a missing or non-string caption and expose a nullable HTMLTableElement as `element`

#### Scenario: Native semantics and ownership

- **WHEN** the parent supplies caption text containing markup, table classes, attributes, listeners and slot rows
- **THEN** the caption is escaped, native attributes and listeners apply to the table, classes merge, and a role or DOM content override cannot replace native table semantics or children

### Requirement: Application row updates and lifecycle

The adapter SHALL render current slot content and attributes without data ownership, model events or a controller. Matching SSR and client renders SHALL preserve native nodes without hydration warnings or cross-request state.

#### Scenario: Hydrated keyed updates

- **WHEN** the application hydrates, reorders keyed rows, edits content, adds or removes rows and displays an empty result
- **THEN** the same table reflects each update, surviving keyed rows retain identity and nested controls keep native activation without synthetic edits

#### Scenario: Removal and remount

- **WHEN** the application removes and remounts the table repeatedly
- **THEN** old nodes disconnect, the current ref resolves the new table and a native action runs once per activation

### Requirement: Local overflow and fidelity

The adapter SHALL wrap the table in a focusable `div.shlz-table-wrap` region named from the current caption and rely on existing Table CSS without grid roles or arrow-key handlers.

#### Scenario: Standard cells

- **WHEN** normal header and body rows render and the pointer hovers and leaves a body row
- **THEN** ordinary cells retain the core 50px height, 8px inline padding, 1px divider and distinct heading and body typography, with the core hover paint only during hover

#### Scenario: Narrow viewport

- **WHEN** long content and intrinsically wide columns exceed a 320px viewport
- **THEN** text can wrap, the focused region scrolls horizontally by keyboard to reveal trailing content, nested controls remain reachable and the document does not overflow
