## Context

V38 defines date-only models. Date-Picker.svg and Calendar.svg match the hashes and size/state contract in docs/component-audits/date-picker-calendar-contract.md.

## Goals / Non-Goals

Preserve controller ownership of fields and calendar. No Calendar Grid dependency or new parsing.

## Decisions

Render an explicit empty id host. Compare detached values after Vue flush; preserve accepted drafts. Replace the client controller on policy or external changes, restoring field or trigger focus where enabled. Reconcile native reset to the latest parent after native processing.

## Risks / Trade-offs

Replacement closes the popup and discards uncommitted edits. Stable policy function identities avoid unnecessary replacement. Test refusal, reset, hydration and cleanup in Chromium.

## Aggregate CSS discovery

The 360px delivery walkthrough and failing width assertion reproduced a 236px one-month surface with the last column clipped. The aggregate shlz.css imports popover.css after calendar.css. Equal specificity lets generic sizing override Picker-Dropdown 89:5792 (280px, see the Date Picker audit contract). Qualify the picker surface with its Popover class, without changing ordinary Popovers, the two-month rule or reference images.
