## Context

History of changes.svg (873×1558) and the existing History Timeline CSS establish seven presentations, not event behavior.

## Goals / Non-Goals

Project bounded history without imposing a record model, ordering, formatting, persistence, fetching or disclosure state.

## Decisions

Use native ol/li with explicit caller-owned periodId rather than shared counters. Use actor, action and time labels, a default description slot and named payload slots instead of HTML strings. Reuse the Message Thread date and slot predicates internally. Invalid machine dates retain visible text. Existing supporting colors replace low contrast source paint.

## Risks / Trade-offs

Callers must ensure period identifiers are unique and stable across SSR. Exercise two isolated requests and hydration. Test all seven kinds at desktop, narrow and doubled text without changing snapshots.
