## Purpose

Define and test the Vue disclosure and SSR boundary over the existing framework-neutral Calendar Grid before implementing an adapter.

## ADDED Requirements

### Requirement: Consumer-authored server projection

The integration SHALL take parent-owned `expandedIds: readonly string[]` and expose `isExpanded(id)` by membership to the consumer's default slot. The consumer SHALL own the native table, row/date/item content, temporal and unavailable classification, and one native disclosure button per globally unique, stable target ID. For each row or cell pair the same membership SHALL drive `aria-expanded` and inverse target `hidden` on server and client. Import and server rendering MUST NOT require browser globals, construct a controller or share mutable request state.

#### Scenario: Independent server requests

- **WHEN** two requests render the same grid with opposite row and cell membership
- **THEN** each response contains its own expanded and collapsed pairs with stable IDs and native table header associations

#### Scenario: Hydrate the same input

- **WHEN** Vue hydrates server markup with matching consumer inputs
- **THEN** it retains the table, controls, targets and disclosure state without a hydration diagnostic or disclosure notification

### Requirement: Controlled disclosure lifecycle

The integration SHALL attach one existing Calendar Grid controller on browser mount and destroy it before unmount. Each own-root `shlz:calendar-grid-disclosure` notification SHALL yield exactly one `disclosure` request carrying `{ kind: 'row' | 'cell', id: string, expanded: boolean }`. After Vue settles, the latest parent input SHALL determine the button and target state, including on rejection without a parent render. Projection MUST NOT dispatch further requests or change unrelated pairs.

#### Scenario: Accept and decline native requests

- **WHEN** a parent accepts a row request and ignores a cell request
- **THEN** each activation produces one matching request, the row follows the acceptance and both sides of the cell pair return to their prior state

#### Scenario: Parent writes and rerenders

- **WHEN** the parent changes expansion or unrelated table content after hydration
- **THEN** row and cell DOM reflect the supplied membership without native notifications or Vue requests

#### Scenario: Dispose the host

- **WHEN** a retained disclosure button is activated on the detached grid after unmount
- **THEN** no controller mutation, notification or request occurs
