## Context

V47 and the core Composer define the shell. Vue is optional.

## Goals / Non-Goals

Expose a typed plain text draft; no rich editing, upload or submission logic.

## Decisions

Use named ShlzComposer at the package root with Vue SlotsType, no attribute fallthrough, and V47 props as caller preconditions. Reuse controlledTextEditing rather than introducing a second composition state machine. Parent owns accepted values and all interactive regions.

## Risks / Trade-offs

Synthetic composition sequences cannot certify OS IMEs. A matching first input after composition is indistinguishable from an echo. Require unique IDs per document.
