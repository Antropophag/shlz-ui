## ADDED Requirements

### Requirement: Controlled feedback

The optional Vue entry SHALL export ShlzSnackbar with required open, title and spriteUrl, optional number 0 through 5 (default 5), escaped title, decorative source contour and content-only status or explicit alert. Only id, class, style and data attributes SHALL pass to the root.

#### Scenario: Parent changes state

- **WHEN** matching inputs hydrate and the parent changes the title, number or visibility
- **THEN** hydration preserves open roots without warnings, closed roots are absent and zero remains visible until explicitly closed, without timers, queues or services

### Requirement: Local commands

Nonblank actionLabel and closeLabel SHALL enable named native non-submit buttons. Disabled actions SHALL be inert.

#### Scenario: Consumer handles activation

- **WHEN** keyboard or pointer activates an enabled command
- **THEN** exactly one action or close carries the native event, only close requests update:open(false) once and the parent owns removal and focus restoration
