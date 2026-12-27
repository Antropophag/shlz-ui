## Purpose

Render a single non-interactive Vue identity marker using the existing circular Avatar contract.

## ADDED Requirements

### Requirement: Typed representation

`@shlz/vue` SHALL export `ShlzAvatar` accepting required `content` of kind `text` with short text, `image` with src, or `icon` with src. The numeric size SHALL be 24, 32 (default), 40 or 64. The consumer owns content, URLs and fallback decisions.

#### Scenario: Type checking

- **WHEN** a caller supplies a missing source for an image, contradictory text and src, an unsupported kind or size 48
- **THEN** the packed public types reject the usage

#### Scenario: Replace content

- **WHEN** the parent changes kind or size
- **THEN** exactly one current representation fills the correct circular root, with cover cropping for images and a centered icon at 62.5 percent of the diameter

### Requirement: Accessible identity

The adapter SHALL use a trimmed optional label to convey identity once and SHALL not create an interactive root.

#### Scenario: Named content

- **WHEN** a nonblank label is supplied
- **THEN** an image carries that alt text, or the text or icon root exposes a named image role with no secondary accessible image

#### Scenario: Decorative content

- **WHEN** no nonblank label is supplied beside visible identifying text
- **THEN** the marker is decorative, with empty image alt or a hidden text or icon root

### Requirement: Stable SSR

The adapter SHALL support rendering without browser globals and hydration with matching props.

#### Scenario: Hydrate the matrix

- **WHEN** the twelve size and kind combinations hydrate
- **THEN** the server roots are retained without hydration warnings
