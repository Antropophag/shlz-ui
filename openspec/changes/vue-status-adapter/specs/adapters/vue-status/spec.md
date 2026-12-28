## Purpose

Present application-owned status text through Vue while preserving the framework-neutral Status paint, semantics, and ownership contract.

## ADDED Requirements

### Requirement: Typed Status presentation

`@shlz/vue` SHALL export `ShlzStatus`, `StatusProps`, `StatusPaint`, and `StatusHandle`. `StatusProps` SHALL require a string `text` and SHALL accept an optional `paint` of `blue`, `green`, `bright-green`, `source-blue`, `orange`, `purple`, `cyan`, `pink`, or `neutral`; omitted `paint` SHALL render the default blue family. `StatusHandle.element` SHALL expose the rendered `HTMLSpanElement`.

#### Scenario: Packed type checking

- **WHEN** a caller uses a supported paint and string text or reads the exposed element
- **THEN** the packed public types accept the usage, while rejecting an unsupported paint or non-string text

#### Scenario: Reactive replacement

- **WHEN** the parent changes `text` or `paint`
- **THEN** the same Status root presents exactly the current text and corresponding source-backed paint family

### Requirement: Static text semantics and consumer ownership

The adapter SHALL render a non-interactive text-bearing status without an implicit role, live region, business-state meaning, action, or event contract. It SHALL forward only consumer `id`, `class`, `style`, and `data-*` attributes to the root. The consumer SHALL own domain vocabulary, localization, status-to-paint mapping, transitions, and any surrounding live announcement.

#### Scenario: Plain visible status

- **WHEN** a Status renders application-owned text
- **THEN** the text remains in normal reading order, its meaning does not depend on paint, and the root is not focusable or announced as an implicit live region

#### Scenario: Long application text

- **WHEN** a long translated label renders in a narrow consumer composition
- **THEN** the adapter preserves the complete text and existing 30px pill contract without inventing truncation, wrapping, tooltip, or responsive behavior

### Requirement: Stable SSR and hydration

The adapter SHALL be importable without browser globals and SHALL produce matching server and client markup for matching inputs.

#### Scenario: Hydrate the paint matrix

- **WHEN** all nine paint families, including long text, are rendered on the server and hydrated with matching props
- **THEN** Vue retains the server roots without hydration warnings and subsequent prop updates remain reactive

### Requirement: Component-specific evidence

The change SHALL classify the Vue fixture and live consumer Status roots and SHALL preserve the existing framework-neutral Status occurrences and evidence independently.

#### Scenario: Focused component gate

- **WHEN** the adapter is evaluated for delivery
- **THEN** packed types/SSR, runtime reactivity, accessibility semantics, focused paint/geometry, long-content stress, source integrity, occurrence classification, and one application-owned Vue consumer are each recorded with exact scope and results
