## ADDED Requirements

### Requirement: Person composition

The optional Vue entry SHALL export ShlzPersonTag and PersonTagProps with required name and avatarSrc strings and only id, class, style and data attributes forwarded. It SHALL render the Person Tag span with decorative image and escaped bounded name.

#### Scenario: Parent changes identity

- **WHEN** matching server markup hydrates and name or avatar changes
- **THEN** roots persist without hydration errors, the 30px shell keeps the 24px portrait and long names truncate in narrow space without losing text

### Requirement: Consumer removal

Optional remove with nonblank label and iconSrc SHALL add a named native non-submit button with decorative image and optional disabled state. Missing or blank command inputs SHALL leave static identity.

#### Scenario: Activate command

- **WHEN** pointer or keyboard activates enabled removal, including after remount
- **THEN** one remove event carries the native MouseEvent, disabled controls emit nothing and only the parent changes membership

### Requirement: Shared command geometry

HTML and Vue Person Tags SHALL preserve the native 24×24 command and portrait in constrained space without changing ordinary Tag.

#### Scenario: Narrow closable identity

- **WHEN** a long name is rendered inside 160px
- **THEN** only the name truncates, the root does not overflow and keyboard focus remains visible
