## Purpose

Provide a typed Vue presentation seam for one source-backed file identity while native navigation and application command effects retain clear ownership.

## ADDED Requirements

### Requirement: Typed file content

`@shlz/vue` SHALL export `ShlzFileRow` with a required nonblank `name`, optional text `meta`, optional decorative `visual`, and optional ordered `actions`. A visual SHALL be either an application-owned image source or an `@shlz/icons` name with its sprite URL. Each action SHALL have a unique nonblank identifier, an accessible label, an icon name and sprite URL, and an optional disabled state.

#### Scenario: Packed type checking

- **WHEN** a caller supplies a missing filename, contradictory visual kinds, an action without a label or icon, or adapter-owned upload/progress fields
- **THEN** the packed public types reject that usage

#### Scenario: Replace presented data

- **WHEN** the parent replaces the filename, metadata, visual, actions, or disabled action state
- **THEN** the row presents only the current values in the declared order without retaining stale content or handlers

### Requirement: Native primary semantics

The adapter SHALL render a non-interactive row root. A nonblank `href` SHALL make the complete filename a native anchor and SHALL support the declared `target`, `rel`, and `download` anchor options; an absent or blank `href` SHALL make it non-focusable text. The visible filename SHALL remain complete in the document and available as a title while its source-backed single line may truncate visually.

#### Scenario: Navigate to a file

- **WHEN** a row receives a nonblank destination
- **THEN** the filename is the only primary native link and keyboard activation retains native anchor behavior

#### Scenario: Present a read-only file

- **WHEN** a row has no nonblank destination
- **THEN** the filename is rendered as non-interactive text and the row does not acquire a role, tab stop, or click delegation

### Requirement: Application-owned actions

The adapter SHALL render each declared action as an independent native `button` of type `button`, SHALL expose the action label as its accessible name, and SHALL emit one `action` event containing that action's identifier and native mouse event after an enabled action is activated. The application SHALL own every resulting command and side effect.

#### Scenario: Run an enabled command

- **WHEN** a user activates an enabled trailing action
- **THEN** the primary target is not activated and exactly one action event identifies the requested application command

#### Scenario: Disabled command

- **WHEN** a trailing action is disabled
- **THEN** its native button is disabled and no action event is emitted from user activation

### Requirement: Source-backed presentation and error context

The adapter SHALL reuse the framework-neutral File Row classes for the 55px body, decorative 38px visual, container-owned width, default and real hover paint, ellipsized filename, optional metadata, and fixed trailing actions. A nonblank `error` SHALL select the existing 73px error composition, expose its message as text, and associate it with the primary filename element; blank or absent error content SHALL not create an error state.

#### Scenario: Long narrow row

- **WHEN** a long filename with metadata, visual, and multiple actions is rendered in a narrow container
- **THEN** the filename ellipsizes while the complete name remains available and the visual and actions remain contained without defining a public width enum

#### Scenario: Invalid row context

- **WHEN** the error message changes between nonblank, different nonblank, and blank values
- **THEN** the current message and error presentation update without stale descriptive references

### Requirement: Accessible decorative content

The adapter SHALL keep the visual and action graphics out of the accessibility tree, SHALL name action buttons from their labels, and SHALL not duplicate the filename's accessible name.

#### Scenario: Inspect the accessibility tree

- **WHEN** a row contains an image visual and icon actions
- **THEN** the filename is announced once, each action is announced from its label, and no decorative graphic creates another accessible image name

### Requirement: Stable SSR lifecycle

The adapter SHALL render without browser globals, hydrate matching server markup without warnings, expose its current root and primary native elements, and remove all row-owned nodes and action listeners when unmounted.

#### Scenario: Hydrate and remount a row

- **WHEN** a server-rendered row hydrates, reacts to prop changes, unmounts, and mounts again
- **THEN** server roots are retained, the exposed elements track the current nodes, and each enabled action activation produces exactly one event
