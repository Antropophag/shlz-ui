## Context

The existing Chromium job starts one shared static Showcase server. Playwright isolates browser contexts and currently serializes 56 spec files. Vue checks follow the Chromium command.

## Goals / Non-Goals

Reduce elapsed time on the existing runner without changing which tests execute, retry limits, visual tolerances, local defaults or check names.

## Decisions

Pass the worker limit through npm to the CI command only. Keep fullyParallel disabled so tests within each file retain ordering. A multi-job shard matrix would repeat setup and require an aggregate status; changing the shared config would affect local runs. Neither is needed for two workers.

## Risks / Trade-offs

The two-worker probe exposed a catalog setup race: a synchronous clone ran before deferred cards existed. Move the existing 181-card assertion into shared icon setup so each test waits for the same prerequisite. The first Linux run also exposed an early controller read in overlay tests. Wait for the existing Showcase readiness signal in their setup rather than using a timeout or mutating product initialization. CPU and memory contention can offset gains. Compare discovery lists and an identical local functional sample, then use Linux CI as the visual gate. Local timings are not a CI speed guarantee. If regressions appear, revert the worker argument rather than relaxing snapshots or increasing retries.
