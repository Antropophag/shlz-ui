## ADDED Requirements

### Requirement: Command shell

The package root SHALL export ShlzRichTextToolbar, RichTextToolbarProps, RichTextToolbarGroup and RichTextToolbarCommand. Required label and spriteUrl strings and readonly groups SHALL produce a named core toolbar with ordered named groups (id, label, commands) and native type=button controls (unique string id, nonblank label, icon: IconName). Icons SHALL be decorative sprite SVGs. Only explicit boolean pressed SHALL set aria-pressed.

#### Scenario: Mixed commands

- **WHEN** a toggle is false beside a momentary action
- **THEN** only the toggle exposes aria-pressed=false and both buttons have accessible names

### Requirement: Controlled activation

Each enabled native activation SHALL emit command(id: string) once without changing parent state, moving focus programmatically or executing formatting. Native Tab order SHALL skip disabled commands. Optional disabled on the toolbar SHALL set aria-disabled=true and disable all buttons; optional command disabled SHALL disable just that command. Disabled commands SHALL emit nothing.

#### Scenario: Dispatch preview

- **WHEN** the user tabs across an unavailable command and presses Enter or Space
- **THEN** the app receives only the enabled id and controls subsequent pressed and disabled changes

### Requirement: Server isolation

Independent requests SHALL render escaped names and current states without browser globals. Matching hydration SHALL preserve the toolbar and descendant nodes without diagnostics or command emissions.

#### Scenario: Two requests

- **WHEN** a locked toolbar and an editable toolbar render concurrently
- **THEN** neither request inherits the other's labels or locks
