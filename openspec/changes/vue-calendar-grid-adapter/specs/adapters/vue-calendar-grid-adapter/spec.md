## ADDED Requirements

### Requirement: Controlled Calendar Grid

@shlz/vue SHALL export ShlzCalendarGrid with readonly expandedIds and a scoped isExpanded(id) default slot around consumer-authored native table content. It SHALL preserve V36 SSR isolation, hydration identity and scoped controller lifetime without adding date logic.

#### Scenario: Project native content

- **WHEN** a consumer renders and hydrates matching inputs
- **THEN** the wrapper preserves native table headers and disclosure membership without initial events or node replacement

#### Scenario: Reconcile keyboard requests

- **WHEN** a mounted row or cell control is activated
- **THEN** the adapter emits one disclosure request and silently restores the latest parent membership after Vue settles, with detached controls inactive after unmount
