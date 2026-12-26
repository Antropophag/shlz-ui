## Purpose

Give Vue applications a typed, accessible way to render the existing SHLZ icon sprite without browser-only setup.

## ADDED Requirements

### Requirement: Public sprite interface

`@shlz/vue` SHALL export `ShlzIcon` requiring `name` of type `IconName` from `@shlz/icons` and `spriteUrl` of type string. Consumers supply a trusted, same-origin sprite URL without a fragment. The adapter SHALL render a non-focusable `svg.shlz-icon` using the public viewBox and sprite reference for the current inputs.

#### Scenario: Change icon after mounting

- **WHEN** a caller changes the name or sprite URL
- **THEN** the SVG viewBox and use reference match the new inputs, including supported compatibility names

#### Scenario: Type checking

- **WHEN** a TypeScript consumer supplies an unknown literal name or omits the sprite URL
- **THEN** type checking rejects the usage

### Requirement: Accessible naming

The adapter SHALL use optional string `label` as its sole accessible naming input.

#### Scenario: Decorative inside a named button

- **WHEN** the label is absent, empty or whitespace-only
- **THEN** the SVG has aria-hidden=true and no image role or accessible label, leaving the button name unchanged

#### Scenario: Informative image

- **WHEN** a nonblank label is supplied or updated
- **THEN** the SVG exposes role img and the trimmed accessible label without aria-hidden

### Requirement: Server rendering

The adapter SHALL support server import and rendering without DOM globals and matching-input hydration.

#### Scenario: Hydrate the server output

- **WHEN** a browser hydrates either naming mode with identical inputs
- **THEN** the SVG is reused without hydration mismatch and subsequent input changes update its semantics
