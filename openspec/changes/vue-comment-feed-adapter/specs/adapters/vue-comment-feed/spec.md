## ADDED Requirements

### Requirement: Native comment projection

The Vue package SHALL export ShlzCommentFeed and ShlzCommentItem with typed props and consumer-owned content and actions.

#### Scenario: Parent supplies a comment

- **WHEN** a caller supplies a labelled feed with keyed items
- **THEN** ordered list items contain articles with visible author, time and body, optional avatar, attachments, summary and actions without generated data or mutation

#### Scenario: Ticket interaction

- **WHEN** a keyboard or pointer user invokes a contextual action
- **THEN** the consumer controls editing, deletion or reply and feedback while the adapter remains presentational

### Requirement: Server rendering

The pair SHALL isolate concurrent renders and hydrate matching content in place.

#### Scenario: Separate requests

- **WHEN** callers render distinct authors and hydrate matching inputs
- **THEN** content stays request-local and list, article and control nodes retain identity
