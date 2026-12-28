## ADDED Requirements

### Requirement: Local notification

The optional Vue entry SHALL export ShlzNotification with required title, optional message, default/danger/light paint, optional decorative checkmark and optional actionLabel, actionDisabled and closeLabel. The component SHALL render escaped text using existing Notification classes without core changes.

#### Scenario: Reactive feedback

- **WHEN** matching inputs render on server and hydrate
- **THEN** roots persist without warnings and reactive changes update visible feedback, preserving long content at narrow widths

### Requirement: Announcement and commands

The component SHALL use status by default or explicit alert on content only independently of paint, forward only id/class/style/data attributes to the root and render named native non-submit controls only for nonblank labels.

#### Scenario: Consumer handles activation

- **WHEN** an enabled action or close control is activated by keyboard or pointer
- **THEN** exactly one corresponding action or close event carries the native event, disabled actions remain inert, and the consumer owns removal, focus return and lifetime without a global service
