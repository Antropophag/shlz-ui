## Purpose

Provide a controlled Vue 3 Tabs interface that preserves the framework-neutral Tabs semantics, source-backed visual families, and server-safe lifecycle.

## ADDED Requirements

### Requirement: Typed controlled interface

`@shlz/vue` SHALL export `ShlzTabs`, `TabsItem`, `TabsProps`, `TabsVariant`, and `TabsHandle`. `TabsProps` SHALL require `items: readonly TabsItem[]`, `modelValue: string`, and a nonblank `ariaLabel`, SHALL accept `variant: "underline" | "pill" | "boxed"` defaulting to `"underline"`, and SHALL emit `update:modelValue` with an item identity. Each `TabsItem` SHALL contain a nonblank unique `id`, a nonblank `label`, and optional `disabled`. `TabsHandle.element` SHALL expose the current root element. Native root attributes and listeners SHALL apply to that root.

#### Scenario: Packed public types

- **WHEN** a package consumer type-checks valid controlled Tabs usage and invalid usages with a missing accessible label, unsupported variant, mutable selection event payload, or incomplete item
- **THEN** the packed declarations accept the valid usage and reject each invalid usage

#### Scenario: Invalid runtime item set

- **WHEN** runtime input contains no items, duplicate or blank item identities, a blank label, no enabled item, or a `modelValue` that does not identify an enabled item
- **THEN** rendering fails with a descriptive `TypeError` instead of producing an ambiguous tablist

#### Scenario: Root attributes and handle

- **WHEN** a consumer supplies root `id`, class, style, data attributes, a bubbling listener, and a template ref
- **THEN** those attributes and listener belong to the single Tabs root and `TabsHandle.element` references that root

### Requirement: Application-owned content and selection

The application SHALL own the item collection, selected identity, and panel data. `ShlzTabs` SHALL provide a `tab` scoped slot and a default panel scoped slot, each receiving the current `item` and `selected` state; the tab slot SHALL fall back to `item.label`. The adapter SHALL render every declared tab and its corresponding panel, emit selection requests, and never mutate application data.

#### Scenario: Select by pointer

- **WHEN** a user activates an enabled unselected tab
- **THEN** the adapter emits exactly one `update:modelValue` with that item id and does not change the controlled selection until the parent supplies the new `modelValue`

#### Scenario: Replace controlled data

- **WHEN** the parent atomically changes labels, disabled states, item order, panel content, and `modelValue` to another enabled item
- **THEN** one tab and its matching panel are selected, obsolete content and relationships are absent, and no selection event is emitted merely because props changed

#### Scenario: Disabled request

- **WHEN** a disabled tab is clicked or receives programmatic activation
- **THEN** it emits no model update and its panel remains unselected

### Requirement: Accessible relationships and automatic activation

`ShlzTabs` SHALL render a horizontal named tablist of native button tabs and root-scoped tabpanels with unique stable `id`, `aria-controls`, `aria-labelledby`, `aria-selected`, roving `tabindex`, `hidden`, and disabled relationships. Arrow Left/Right SHALL wrap through enabled tabs and Home/End SHALL move to the first/last enabled tab; each keyboard move SHALL focus the destination and request its selection.

#### Scenario: Keyboard navigation

- **WHEN** focus is on an enabled tab and the user presses Arrow Left, Arrow Right, Home, or End
- **THEN** focus moves according to the horizontal automatic-activation contract, disabled tabs are skipped, and exactly one update is emitted for a changed destination

#### Scenario: Controlled selection update

- **WHEN** the parent changes `modelValue` without a user interaction
- **THEN** the matching tab receives selected/tab-stop state and the matching panel becomes visible without moving focus or emitting a model update

#### Scenario: Accessible panel content

- **WHEN** scoped slots render custom tab labels and interactive or plain panel content
- **THEN** the supplied item label remains the tab's accessible name and each panel remains uniquely labelled by its controlling tab

### Requirement: Source-backed visual families

The adapter SHALL reuse the existing Tabs classes for underline 61px, pill 40px, and boxed 39px families without introducing new visual values. It SHALL preserve active, inactive, real hover, focus-visible, and disabled paint for each applicable family; tab width SHALL remain content-driven and overflow/wrapping policy SHALL remain consumer-owned.

#### Scenario: Variant and state matrix

- **WHEN** all three variants render selected, unselected, hovered, keyboard-focused, and disabled examples
- **THEN** focused browser evidence confirms the existing family geometry and state paint without adapter-specific style overrides

#### Scenario: Long content in a narrow consumer

- **WHEN** long Cyrillic labels and panel content render in a 320px consumer
- **THEN** relationships and selection remain correct while the adapter makes no undocumented collapse, scrolling, or overflow promise

### Requirement: Stable SSR and lifecycle

The adapter SHALL import and render without browser globals, produce deterministic tab/panel relationships for identical server and client input, hydrate without replacing server roots, and attach no imperative framework-neutral Tabs controller. Unmounting SHALL leave no adapter listener or state ownership behind.

#### Scenario: Server render and hydrate

- **WHEN** a valid selected item and all three variants are server-rendered and hydrated with matching input
- **THEN** server roots and relationship ids are retained with no hydration warning or browser-global access

#### Scenario: Remount lifecycle

- **WHEN** the consumer repeatedly unmounts and remounts Tabs and then performs one click and one keyboard move
- **THEN** each interaction emits one update only and no detached root responds
