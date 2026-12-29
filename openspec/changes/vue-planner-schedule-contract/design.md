## Context

`docs/components/planner-schedule.md` and `tools/fixtures/planner-schedule.html` expose CSS tracks and native controls, not a selection controller.

## Goals / Non-Goals

One V43 consumer: a service dispatcher reviews two overlapping appointments, chooses one and reads the parent-owned summary beside the schedule. Filtering can hide that appointment. No Popover, editing, drag, ranges, recurrence, clock, unavailable overlays, navigation or persistence.

## Decisions

- Accept ready-to-render text and validated integer coordinates from the parent. Dates and automatic lane packing would duplicate business rules and make SSR depend on timezone or ordering. Invalid geometry and duplicate IDs are outside the contract.
- Emit one select request instead of a model update plus a click event. Reopening the same appointment is useful; clearing is a parent action. Use aria-current for the current item, not toggle semantics. A stale ID is inert, not a request to change parent state.
- Use native buttons with complete accessible names. Stable event keys preserve identity across reordering; no global DOM IDs, controller or browser-only mount phase are needed.

## Risks / Trade-offs

The caller must keep labels and placement consistent. The probe tests the boundary, not visual fidelity, a shipped consumer or the V43 component gate.
