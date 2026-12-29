## Context

The user authorized V35 through draft delivery. The repository owns the adapter boundary and source authority (AGENTS.md and V00). No product decisions are reopened.

## Goals / Non-Goals

Trace V00–V34 at 207ddf8. Exclude subsequent adapters and component certification.

## Decisions

Compare public exports with consumer documentation, specs and actual fixtures. Run shared checks and repeat the three #158 probes without retries where platform baselines permit. Separate historical CI from current results.

## Risks / Trade-offs

Passing repeats cannot establish absence of flakes. Local platform coverage does not replace Linux CI or independent reviews.
