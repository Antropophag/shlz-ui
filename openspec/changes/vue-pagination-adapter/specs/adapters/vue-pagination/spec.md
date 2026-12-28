## Purpose

Render an application-owned page window through Vue while preserving the framework-neutral Pagination contract, native link navigation, and accessible boundary semantics.

## ADDED Requirements

### Requirement: Typed application-owned page model

`@shlz/vue` SHALL export `ShlzPagination` with a required nonblank landmark label, icon sprite URL, current page value, ordered page-or-ellipsis items, and previous and next direction states. A page item SHALL contain a string or numeric value and a nonempty `href`; an ellipsis SHALL contain no destination; an available direction SHALL contain a nonempty `href` and accessible label; an unavailable direction SHALL contain visually hidden unavailable text and no destination. The application SHALL own page values, item order, window calculation, URLs, totals, routing, and result state.

#### Scenario: Packed type contract

- **WHEN** a caller supplies a valid page window and direction states
- **THEN** the packed public types accept string or numeric page values, page destinations, keyed ellipses, available directions, and unavailable directions

#### Scenario: Reject unsupported ownership

- **WHEN** a caller omits the landmark label or sprite URL, gives an ellipsis an `href`, gives an unavailable direction an `href`, omits a page destination, or supplies totals in place of an ordered window
- **THEN** the packed public types reject that usage

#### Scenario: Render the supplied window

- **WHEN** the application supplies ordered pages and keyed ellipses with exactly one page value equal to the current value
- **THEN** the adapter renders one list item per supplied item in that order, hides ellipses from assistive technology, and marks exactly the matching destination with `aria-current="page"`

### Requirement: Native accessible navigation

The adapter SHALL render a named navigation landmark containing native anchors for all available page and direction destinations. It SHALL render unavailable directions as non-link, non-focusable content with `aria-disabled="true"` and the supplied visually hidden unavailable text. Direction icons SHALL be decorative and use the public SHLZ icon sprite.

#### Scenario: Navigate with native links

- **WHEN** a user focuses and activates an available page or direction
- **THEN** native link keyboard, URL, modifier-click, and browser behavior remain available without a library router or click suppression

#### Scenario: Observe or intercept navigation

- **WHEN** an available destination receives a click
- **THEN** the adapter emits one `navigate` event identifying page, previous, or next, its `href`, the page value when applicable, and the original `MouseEvent`; navigation remains uncancelled unless the consumer calls `preventDefault()` on that event

#### Scenario: Reach a boundary

- **WHEN** reactive props change an available previous or next direction to unavailable
- **THEN** the former anchor is replaced by the disabled non-link contract, emits no navigation event, and is absent from the tab order

### Requirement: Stable reactive and server rendering

The adapter SHALL derive its output only from current props, expose its root navigation element, and support server-safe import, server rendering, and hydration without browser-global access or retained internal page state.

#### Scenario: Update the page model

- **WHEN** the application replaces the current value, ordered items, direction states, labels, or destinations
- **THEN** the rendered list, current marker, accessible names, links, and boundary elements reflect only the latest props without duplicate listeners

#### Scenario: Hydrate Pagination

- **WHEN** matching Pagination props are rendered on the server and hydrated in a browser
- **THEN** the existing root is retained without hydration warnings and subsequent native navigation emits exactly one event

#### Scenario: Remount Pagination

- **WHEN** the consumer repeatedly mounts and unmounts the adapter
- **THEN** no page state or event listener survives an unmount

### Requirement: Source-backed presentation and stress behavior

The adapter SHALL use the existing framework-neutral Pagination classes and one source-backed 40 px item size without adding compact, large, single-line, or automatic-collapse modes.

#### Scenario: Render supported states

- **WHEN** the page window contains default, current, ellipsis, available-direction, and disabled-direction items
- **THEN** their markup selects the existing source-backed styles and decorative arrow assets without introducing new design values

#### Scenario: Fit a narrow consumer

- **WHEN** the available width cannot contain the supplied window on one row
- **THEN** whole items wrap without clipping or hidden horizontal overflow and the adapter does not alter the application-owned window
