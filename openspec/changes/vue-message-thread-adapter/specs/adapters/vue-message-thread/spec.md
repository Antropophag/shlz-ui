## ADDED Requirements

### Requirement: Native message projection

The package SHALL expose typed ShlzMessageThread and ShlzMessageItem as a labelled ordered list and keyed list items with article, visible author, time and body using the Message Thread styles.

#### Scenario: Dispatch correspondence

- **WHEN** a parent supplies grouped incoming and outgoing messages
- **THEN** preserve order and direction, optional incoming avatar, attachments and metadata without placeholders; native actions and empty/loading views remain consumer-owned

#### Scenario: Timestamp semantics

- **WHEN** a visible label accompanies an optional datetime
- **THEN** render time only for a valid Gregorian YYYY-MM-DD (0001–9999) optionally followed by T, HH:mm, optional :ss and required Z or ±HH:mm offset for timestamps (hours 00–23, minutes and seconds 00–59); otherwise render a span without datetime

### Requirement: Stable integration

Vue projection SHALL be request-local and usable through the packed public entry.

#### Scenario: Server and client

- **WHEN** concurrent requests render distinct messages and identical inputs hydrate
- **THEN** requests remain isolated and hydration preserves list, article, content and action nodes without warnings

#### Scenario: Bounded responsive thread

- **WHEN** dispatch messages contain long localized or unbroken text and multiple attachments at narrow widths or doubled text
- **THEN** messages remain readable, contained and operable with keyboard and pointer
