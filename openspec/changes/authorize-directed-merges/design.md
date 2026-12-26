## Context

Delivery proves an open PR. Authorization to implement is not a merge decision.

## Goals / Non-Goals

Support explicit user instructions for one PR or a bounded set. No automatic merges, changed release rules or enforcement code.

## Decisions

Keep the procedure in the execution guide and point both general and component work there. Apply the target branch policy, not proposed permissions. Bind each merge to its checked head and verify remote results before continuing.

## Risks / Trade-offs

A changing head or stale checks can invalidate evidence. Stop on uncertainty and revalidate each PR separately. The policy change itself requires user merge under the old rules.
