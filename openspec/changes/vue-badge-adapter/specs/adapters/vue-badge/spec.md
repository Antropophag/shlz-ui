## Purpose

Provide a typed, non-interactive Vue adapter for source-backed Badge counts and dots while preserving application ownership of meaning, formatting, and announcements.

## ADDED Requirements

### Requirement: Discriminated Badge interface

`@shlz/vue` SHALL export `ShlzBadge` and `BadgeProps` as a discriminated count-or-dot interface. Count mode SHALL accept required nonblank string `content`, optional `size` of `small` or `medium`, optional `tone` of `blue`, `invert`, or `neutral`, and an optional accessible `label`. Dot mode SHALL accept only `kind: "dot"` and optional `tone` of `blue` or `neutral`; it SHALL reject count content, count size, count-only paint, and label props. Defaults SHALL be count mode, small size, and blue tone.

#### Scenario: Packed type checking

- **WHEN** a packed-package caller supplies each valid count or dot combination
- **THEN** the public declarations accept the usage and expose `ShlzBadge` and `BadgeProps`

#### Scenario: Reject cross-mode combinations

- **WHEN** a caller supplies a dot with content, size, invert tone, or label, or a count without content or with an unsupported size or tone
- **THEN** the packed public declarations reject the usage

### Requirement: Source-backed count rendering

Count mode SHALL render exactly one non-interactive `span.shlz-badge` containing the consumer-provided content. Small and medium SHALL preserve the existing 16px and 23px heights. One trimmed Unicode code point SHALL receive the compact source width; longer supported count content SHALL receive the normal source minimum width and SHALL expand rather than clip under three-plus-character stress. Tone SHALL select only the existing blue, inverted-blue, or neutral-outline paint.

#### Scenario: Render the count matrix

- **WHEN** the consumer renders both sizes, all three tones, and one-character and multi-character content
- **THEN** every count has the corresponding source-backed geometry, typography, paint, and intrinsic width behavior

#### Scenario: Stress a formatted count

- **WHEN** the consumer supplies a nonblank three-plus-character formatted count in a narrow composition
- **THEN** the badge retains its selected height, expands inline without clipping its content, and does not resize its parent interaction target

#### Scenario: Replace count presentation

- **WHEN** the parent changes count content, size, or tone
- **THEN** the same current Badge root reflects the new supported presentation without stale content or modifier state

### Requirement: Source-backed dot rendering

Dot mode SHALL render exactly one empty, non-interactive `span.shlz-badge-dot` with the existing fixed 10px geometry and blue or neutral paint. It SHALL always be hidden from the accessibility tree; the consuming composition SHALL provide any meaningful adjacent text.

#### Scenario: Render dot tones

- **WHEN** blue and neutral dots render beside application-owned explanatory text
- **THEN** each dot preserves the source-backed geometry and paint, contains no content, and has `aria-hidden="true"`

#### Scenario: Switch representation

- **WHEN** the parent reactively changes between a count and a dot
- **THEN** exactly one current Badge representation remains, with no count content, label, size, or paint state leaking into dot mode

### Requirement: Static accessibility and ownership

The adapter SHALL remain presentation-only. It SHALL NOT add control, `status`, live-region, focus, keyboard, or announcement semantics and SHALL NOT forward event handlers. A nonblank count `label` SHALL replace the count's accessible text once through `aria-label`; without it, the visible count SHALL remain available to the containing composition. The adapter SHALL accept consumer `class`, `style`, `id`, and `data-*` attributes on its root while retaining ownership of structural classes and accessibility semantics.

#### Scenario: Named count

- **WHEN** a count receives a nonblank label such as `"12 unread notifications"`
- **THEN** its root exposes that trimmed accessible label once while retaining the visible formatted count

#### Scenario: Contextual count without label

- **WHEN** an unlabeled count is nested in an already named link, button, tab, or list item
- **THEN** its visible content participates in the containing composition without creating a second role, focus target, or live region

#### Scenario: Reject interaction leakage

- **WHEN** runtime attrs include click handlers, role, tabindex, or live-region attributes
- **THEN** the rendered Badge remains a non-focusable span with no forwarded handler or adapter-created announcement behavior

### Requirement: Stable SSR and hydration

The adapter SHALL import and render without browser globals and SHALL hydrate matching count and dot inputs without warnings or replacement of their server-rendered roots.

#### Scenario: Hydrate the variant matrix

- **WHEN** the complete count and dot variant matrix is server-rendered and hydrated with matching props
- **THEN** all server roots are retained, their semantics and content match, and hydration reports no warning
