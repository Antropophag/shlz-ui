## ADDED Requirements

### Requirement: Delivery confirmation overlays

The Vue consumer SHALL compose existing Drawer, Modal, Popover and Button adapters without a new overlay manager.

#### Scenario: Escape ownership

- **WHEN** keyboard users open the delivery drawer, confirmation and terms after hydration
- **THEN** the closed server roots are retained and each Escape dismisses only the innermost layer and returns focus to its trigger

#### Scenario: Apply and reopen

- **WHEN** users apply from the open terms panel on a narrow screen
- **THEN** the confirmation subtree is removed, the drawer shows the choice with focus on its action and reopening creates a fresh closed panel without stale Escape handling
