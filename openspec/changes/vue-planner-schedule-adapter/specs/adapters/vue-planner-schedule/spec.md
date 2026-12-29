## ADDED Requirements

### Requirement: Normalized schedule

The Vue boundary SHALL take a region `label: string`, `days` and `slots` (readonly string labels, 1–7 days and 1–24 slots), and `events` (readonly, 0–60 records). Each record supplies unique stable nonempty string `id`, string `title`, `time`, `status`, and integer `day`, `start`, `end`, `lane`, `laneCount`. Parent inputs use zero-based day and lane within bounds, shared laneCount of one or two for overlaps and `0 <= start < end <= slots.length`. The boundary SHALL map counts and coordinates directly to core CSS properties and render one keyed native button per event in supplied list order with title, day, time and status accessible. It SHALL NOT parse dates, sort, pack or mutate inputs.

#### Scenario: Concurrent appointments

- **WHEN** two identically titled appointments share a time in distinct lanes
- **THEN** both appear in separate lanes in supplied order with their supplied status

### Requirement: Controlled current appointment

Only the matching `selectedId: string | null` SHALL mark an event current via aria-current. Each native activation including repeat SHALL emit only `select(id: string)` once, with no optimistic change, toggle, automatic fallback or prop echo.

#### Scenario: Parent declines or accepts

- **WHEN** the dispatcher activates another appointment and then repeats the request by keyboard
- **THEN** the old item remains current until the parent accepts and updates its adjacent summary

#### Scenario: Filtering

- **WHEN** events reorder, the current ID disappears, the list empties or selection clears
- **THEN** selection follows identity when present and otherwise nothing is current without emitting

### Requirement: Deterministic hydration

SSR SHALL render the full labelled core schedule and current state without browser globals, clock or implicit locale. Equal inputs SHALL hydrate in place without warnings, selection requests or duplicate handlers.

#### Scenario: Initial selection

- **WHEN** a server-selected appointment hydrates
- **THEN** its existing button remains current and the first activation emits once

### Requirement: Public dispatcher integration

The packed @shlz/vue entry SHALL expose ShlzPlannerSchedule and its typed event record. The Vue consumer SHALL use overlapping assignments and a parent-owned summary, with local scroll containment and native keyboard access.

#### Scenario: Narrow dispatcher

- **WHEN** a dispatcher uses Enter or Space on a concurrent assignment at narrow width
- **THEN** the summary follows selection without expanding the document
