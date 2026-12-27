## Purpose

Offer native Vue text navigation and non-interactive unavailable text using SHLZ styles.

## ADDED Requirements

### Requirement: Native navigation

`@shlz/vue` SHALL export `ShlzLink` with required `href: string | null` and default slot content. A nonblank destination SHALL render `a.shlz-link` with that href and native attributes and listeners. Consumers supply trusted destinations and meaningful non-interactive slot content.

#### Scenario: Keyboard and pointer activation

- **WHEN** a user follows an enabled link by Enter or click
- **THEN** the browser follows the destination once unless the consumer cancels the native event

#### Scenario: Declaration checks

- **WHEN** a typed consumer omits href or supplies a router object
- **THEN** type checking rejects the usage

### Requirement: Destination changes

A null or blank destination SHALL produce `span.shlz-link.shlz-link--disabled` without focus, navigation attributes, interactive roles or event listeners. The exposed `element` SHALL follow the current root.

#### Scenario: Reactive availability

- **WHEN** the parent updates slot content and switches from a link to unavailable text and back
- **THEN** the text stays current, unavailable content is skipped by Tab and the restored link uses only the current destination and listeners

### Requirement: Server rendering

The adapter SHALL support SSR without DOM globals and matching-input hydration.

#### Scenario: Hydrate both modes

- **WHEN** an anchor and unavailable text hydrate
- **THEN** both retain their server nodes without hydration warnings
