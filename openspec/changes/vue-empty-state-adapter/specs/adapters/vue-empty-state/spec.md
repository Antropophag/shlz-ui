## Purpose

Provide a semantic Vue presentation of the established Empty State regions and variants while leaving application state, content, and actions with the consumer.

## ADDED Requirements

### Requirement: Typed Empty State composition

`@shlz/vue` SHALL export `ShlzEmptyState` with a `variant` of `fluid` (default), `simple`, `customize`, or `basic`; a `headingLevel` of 2 through 6 (default 2); and named `visual`, `title`, `description`, and `actions` slots. It SHALL expose the rendered root element through its component handle and forward native div attributes and listeners without defining component events.

#### Scenario: Packed type contract

- **WHEN** a packed consumer uses each supported variant, heading level, named slot, native div attribute, or root handle
- **THEN** type checking accepts the usage and rejects unsupported variants, heading levels, or slot names

#### Scenario: Optional regions

- **WHEN** the consumer omits any named slot
- **THEN** the corresponding visual, heading, paragraph, or actions wrapper is absent rather than rendered empty

### Requirement: Preserve framework-neutral presentation

The adapter SHALL render the existing Empty State root and region classes. A source-backed variant SHALL select only its corresponding existing variant class, while `fluid` SHALL add no source-variant modifier. The adapter SHALL not introduce design values or generate illustration, title, description, or action content.

#### Scenario: Source-backed compositions

- **WHEN** Simple, Customize, and Basic are rendered with their canonical short content
- **THEN** each composition retains its established source-backed root geometry, region order, typography, illustration region, and action minima

#### Scenario: Fluid content stress

- **WHEN** a fluid composition contains a long title, long description, native action, and consumer visual in a narrow container at 200 percent text size
- **THEN** its rendered regions remain ordered, readable, and contained without clipping or horizontal page overflow

### Requirement: Semantic and accessible regions

The adapter SHALL wrap title content in the selected native heading level, description content in a paragraph, and actions in a neutral group container. A present visual SHALL be decorative by default; a trimmed nonblank `visualLabel` SHALL instead expose the visual wrapper as one named image. Slotted visual descendants remain consumer-owned and SHALL not create an additional accessible image name for the same illustration.

#### Scenario: Page-appropriate heading

- **WHEN** the consumer selects heading level 4 and supplies title and description slots
- **THEN** the output contains an `h4` followed by a paragraph and does not add a live, alert, or error role

#### Scenario: Decorative visual

- **WHEN** the visual slot is present without a nonblank visual label
- **THEN** the visual wrapper and its decorative content are absent from the accessibility tree

#### Scenario: Meaningful visual

- **WHEN** the visual slot is present with a padded nonblank visual label
- **THEN** the wrapper exposes one image role with the trimmed accessible name and the illustration does not duplicate that name

### Requirement: Consumer-owned state and actions

The adapter SHALL own no visibility condition, loading/error/retry state, action command, announcement, or nested-control event. Reactive parent changes SHALL replace props and slot content without stale regions or duplicated handlers; nested Button or Link modules retain their native semantics.

#### Scenario: Replace composition

- **WHEN** the parent changes the variant, heading level, description presence, visual label, or action slot after hydration
- **THEN** the same mounted module reflects only the current composition and invokes a nested native action once per activation

#### Scenario: Application controls visibility

- **WHEN** an application changes between populated and empty results
- **THEN** the application mounts, unmounts, or hides the Empty State and the adapter emits no state-change event or automatic announcement

### Requirement: Stable SSR and hydration

The adapter SHALL import and render without browser globals and SHALL hydrate matching props and slots without replacing its server-rendered root or reporting a hydration mismatch.

#### Scenario: Hydrate representative matrix

- **WHEN** the four variants, both visual accessibility modes, optional-region combinations, and a nested action are server-rendered and hydrated with matching inputs
- **THEN** the server roots are retained and the hydrated semantics and composition match the server output
