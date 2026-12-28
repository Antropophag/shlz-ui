## ADDED Requirements

### Requirement: Document composition

The Vue package SHALL export ShlzDocumentRow with typed rich and compact content, a decorative image, a native full-name title link and metadata. It SHALL NOT provide upload, error or row activation APIs.

#### Scenario: Rich row hydrates

- **WHEN** a rich document is server rendered and hydrated
- **THEN** the existing nodes retain the link, metadata and modification text without duplicate accessible graphics

#### Scenario: Compact narrow list

- **WHEN** a document becomes compact with a long name at 240px
- **THEN** modification text is omitted, the title truncates with its full title attribute and the visual and command columns remain stable

### Requirement: Independent command

The row SHALL support one optional named native button emitting action(id, MouseEvent) following V16 and SHALL leave navigation to the title link.

#### Scenario: Keyboard command

- **WHEN** focus moves from the title to the enabled command and Space is pressed
- **THEN** one command reaches the application without navigating

#### Scenario: Disabled or absent command

- **WHEN** the action is disabled or omitted
- **THEN** keyboard traversal skips it and the title remains navigable
