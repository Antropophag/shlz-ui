## ADDED Requirements

### Requirement: Public controlled date selection

ShlzDatePicker SHALL implement V38 single and range date-only requests, using only own-root picker commits and detached model values. It SHALL retain accepted drafts, follow parent replacement and refusal without echo, and honor reactive policies.

#### Scenario: Parent authority and keyboard

- **WHEN** a user commits by field or calendar and the parent accepts or refuses
- **THEN** exactly one update requests the value and the fields settle to parent authority with focus retained on an enabled control after replacement

#### Scenario: Partial range

- **WHEN** only the first endpoint is entered against null
- **THEN** the null request preserves the endpoint for completion and provisional calendar selection emits nothing

### Requirement: Client ownership

The adapter SHALL hydrate an isolated explicit id host, mount the controller in the browser only and release resources on replacement or teardown.

#### Scenario: Form and lifecycle

- **WHEN** a hydrated picker is reset, reconfigured and unmounted
- **THEN** reset restores current parent authority without requests, enabled controls follow current constraints, and no stale request handler survives

### Requirement: Complete one-month popup

With aggregated styles the one-month Date Picker SHALL retain the 280px dropdown when space permits, leaving ordinary Popovers unchanged.

#### Scenario: Last weekday

- **WHEN** a plain HTML or Vue picker opens at narrow or desktop width
- **THEN** the seventh date column remains fully visible, focusable and selectable
