## Context

V36 established a provisional controller event and consumer-owned native table.

## Goals / Non-Goals

Expose that seam without table generation, date logic or new styling.

## Decisions

Use a typed default slot and readonly expandedIds. Attach the controller on mount and destroy before unmount. After each request silently restore both attributes from current props after nextTick, since rejection need not trigger a render.

## Risks / Trade-offs

Consumers must provide stable unique IDs and matching SSR content. Exercise native keyboard, rejected requests, remount, narrow scrolling and node retention.
