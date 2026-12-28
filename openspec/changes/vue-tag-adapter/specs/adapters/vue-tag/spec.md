## Purpose

Provide Vue consumers with a typed, SSR-safe presentation module for the existing filled and outlined generic Tag contract without adding interaction semantics.

## ADDED Requirements

### Requirement: Typed presentation interface

`@shlz/vue` SHALL export `ShlzTag`, `TagProps`, and `TagVariant`. `TagVariant` SHALL be the closed union `"filled" | "outlined"`; `TagProps` SHALL accept an optional `variant` defaulting to `"filled"` plus only `id`, `class`, `style`, and `data-*` presentation attributes. Consumer-owned visible content SHALL be supplied through the default slot.

#### Scenario: Packed type checking

- **WHEN** a package consumer supplies `variant="selected"`, an adapter prop for an icon, removal, disabled state, model, or click action
- **THEN** the packed public types reject that usage

#### Scenario: Render supported variants

- **WHEN** a consumer renders slotted text with the default variant and with `variant="outlined"`
- **THEN** each current text value appears once in a content-width 30px Tag root with the corresponding established filled or outlined presentation

#### Scenario: Reactive content and variant

- **WHEN** the parent replaces the default-slot text or switches between the two supported variants
- **THEN** the existing Tag instance reflects only the current content and presentation without stale classes or duplicate roots

### Requirement: Non-interactive native structure

The adapter SHALL render one text-bearing `span` using the framework-agnostic `.shlz-tag` contract. It SHALL not emit an action event, create a controller, or forward roles, focusability, keyboard handlers, pointer handlers, or other unsupported attributes that turn the root into a control.

#### Scenario: Presentation-safe attributes

- **WHEN** the consumer supplies an id, additional class, style, or `data-*` audit attribute
- **THEN** the adapter preserves it on the span while retaining the adapter-owned Tag classes

#### Scenario: Unsupported interaction attrs at runtime

- **WHEN** untyped runtime input includes a control role, tabindex, click handler, or keyboard handler
- **THEN** the rendered Tag remains unfocusable and exposes no adapter-owned or forwarded interaction behavior

#### Scenario: Accessible text meaning

- **WHEN** concise visible slot text is rendered
- **THEN** that text is the Tag's accessible meaning with no duplicate accessible name or interactive semantic

### Requirement: Stable SSR and hydration

The adapter SHALL import and render without browser globals and SHALL produce deterministic server and client structure for equal inputs.

#### Scenario: Hydrate filled and outlined Tags

- **WHEN** server-rendered filled and outlined Tags hydrate with matching props and slot content
- **THEN** Vue retains both server roots without hydration warnings

### Requirement: Independent component evidence

The Vue Tag occurrence family SHALL have its own census and component-gate evidence, independent of generic Tag and Person Tag completion status.

#### Scenario: Classify repository occurrences

- **WHEN** the implementation is evaluated for delivery
- **THEN** every Vue Tag root is classified as an executable fixture, live composition, content-stress fixture, inert diagnostic, or legacy/native substitute, with no unexplained occurrence

#### Scenario: Exercise a real Vue consumer

- **WHEN** the consumer changes Tag text and variant and mounts, hydrates, and unmounts the composition
- **THEN** browser evidence proves current DOM content, source-backed geometry and paint, no focusable or actionable root, narrow-container and long-content behavior, clean teardown, and no impact on the separate Person Tag family
