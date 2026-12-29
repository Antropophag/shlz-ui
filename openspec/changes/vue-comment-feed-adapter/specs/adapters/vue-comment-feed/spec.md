## ADDED Requirements

### Requirement: Native comment projection

The Vue package SHALL export ShlzCommentFeed and ShlzCommentItem with typed props and consumer-owned content and actions.

#### Scenario: Parent supplies a comment

- **WHEN** a caller supplies a labelled feed with keyed items
- **THEN** ordered list items contain articles with visible author, time and body, optional avatar, attachments, summary and actions without generated data or mutation

#### Scenario: Localized relative time

- **WHEN** a caller supplies a time label and an optional datetime
- **THEN** the item uses a native time element only for an exact valid YYYY-MM-DD date (years 0001–9999); missing, malformed, impossible or unsupported values produce a visible span, identically on the server and client

#### Scenario: Ticket interaction

- **WHEN** a keyboard or pointer user invokes a contextual action
- **THEN** the consumer controls editing, deletion or reply and feedback while the adapter remains presentational and keeps the action row out of the avatar track without changes to shared CSS

### Requirement: Server rendering

The pair SHALL isolate concurrent renders and hydrate matching content in place.

#### Scenario: Separate requests

- **WHEN** callers render distinct authors and hydrate matching inputs
- **THEN** content stays request-local and list, article and control nodes retain identity
