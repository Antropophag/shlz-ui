## Why

#92 V50 needs a Vue entry point to the existing Dashboard grouped chart.

## What Changes

Expose a typed wrapper and demonstrate it with a workload report; no chart engine or new visualization modes.

## Capabilities

### New Capabilities

- `adapters/vue-bar-chart`: Vue ownership of chart content and lifecycle.

## Impact

Private Vue adapter, consumer, SSR matrix, packed smoke and audit. Core presentation remains authoritative.
