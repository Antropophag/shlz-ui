## Context

V38 defines date-only models. Date-Picker.svg and Calendar.svg match the hashes and size/state contract in docs/component-audits/date-picker-calendar-contract.md.

## Goals / Non-Goals

Preserve controller ownership of fields and calendar. No Calendar Grid dependency or new parsing.

## Decisions

Render an explicit empty id host. Compare detached values after Vue flush; preserve accepted drafts. Replace the client controller on policy or external changes, restoring field or trigger focus where enabled. Reconcile native reset to the latest parent after native processing.

## Risks / Trade-offs

Replacement closes the popup and discards uncommitted edits. Stable policy function identities avoid unnecessary replacement. Test refusal, reset, hydration and cleanup in Chromium.
