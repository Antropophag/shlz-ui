## Why

V08 of issue #92 needs a labeled on/off control for immediate settings. A mixed-state checkbox does not convey switch semantics.

## What Changes

- Add typed `ShlzSwitch` and an immediate preference example with two sizes, native keyboard behavior and SSR.

## Capabilities

### New Capabilities

- `adapters/vue-switch`: Boolean Vue setting using the existing SHLZ switch.

### Modified Capabilities

## Impact

Additive to the optional Vue package, tests and docs. Reuse shared CSS; prevent duplicate events and conflicting ARIA. No persistence, mixed state, custom animation, core redesign or package publication.
