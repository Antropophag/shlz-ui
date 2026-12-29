## ADDED Requirements

### Requirement: Ordered dispatch history

The package SHALL export typed ShlzHistoryTimeline, ShlzHistoryPeriod and ShlzHistoryEntry projecting a labelled ordered list with period and article list items in caller order.

#### Scenario: Event payloads

- **WHEN** an application supplies creation, status, comment, field, tags, people and attachment entries
- **THEN** preserve period descriptions, actor and action labels, slotted content and native actions; omit absent or comment, fragment and whitespace-only slot shells and leave empty/loading views and all mutations to the application

#### Scenario: Timestamp semantics

- **WHEN** an entry carries a visible time label
- **THEN** emit time only for a valid Gregorian YYYY-MM-DD (0001–9999) optionally followed by T, HH:mm, optional :ss and required Z or ±HH:mm offset for timestamps (hours 00–23, minutes and seconds 00–59); otherwise use a span without datetime

### Requirement: Stable integration

The Vue projection SHALL be request-local and available through the packed public entry.

#### Scenario: Server and client

- **WHEN** distinct histories render concurrently and identical inputs hydrate
- **THEN** isolate requests and retain list, period, entry, payload and action nodes without warnings

#### Scenario: Responsive dispatch

- **WHEN** long localized or unbroken content appears at narrow widths or doubled text
- **THEN** preserve readable contained content and keyboard and pointer access to native actions
