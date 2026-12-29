## Context

V42 resolves normalized geometry, identity and controlled selection. Preserve the verified Planner.svg contract in docs/component-audits/planner-schedule-contract.md.

## Decisions

Use keyed native buttons with the core accent paint and scrollable viewport, render synchronously from readonly props. No disabled state, slot inference, browser lifecycle, date arithmetic or details workflow. The parent owns status and selection.

## Risks

Guard overlap, hover/down/focus contrast, narrow scroll, long labels, doubled text and bounded 7 × 24 / 60-event stress. Check server isolation and node identity independently of static markup.
