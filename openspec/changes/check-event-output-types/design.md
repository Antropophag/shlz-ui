## Context

The comparator treats every non-class type as input. Event listeners instead read emitted data.

## Goals / Non-Goals

Protect existing readers without changing package exports or inferring arbitrary data flow.

## Decisions

Classify behaviors event details and their output-only discriminant aliases by public export name across entry points. Compare candidate outputs to baseline outputs, not both ways: narrowing is safe for readers. Preserve existing input rules for other types. Check readable keys separately because structural assignability permits missing optional properties.

## Risks / Trade-offs

New event types and dual-use types need manual classification; declaration comparison cannot prove runtime emissions.
