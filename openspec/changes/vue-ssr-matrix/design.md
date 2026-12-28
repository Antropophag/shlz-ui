## Context

The Vue consumer already renders real adapters and has component-specific interaction and teardown tests.

## Goals / Non-Goals

Detect missing exports and shared request state without another fixture catalog. No product or visual changes.

## Decisions

Compare actual component identities observed in a fresh Node render with runtime exports. Exercise concurrent different inputs and a repeated request. Compare browser DOM identity and IDs across matching hydration. Reuse component suites for browser-only interaction and disposal rather than recreating them.

## Risks / Trade-offs

The consumer covers selected inputs, not arbitrary slot content. Initial dialog visibility is browser-owned; Popover visibility is model-owned.
