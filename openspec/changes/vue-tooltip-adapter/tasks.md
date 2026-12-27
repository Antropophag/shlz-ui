## 1. Contract-first adapter

- [x] 1.1 Add a symmetric packed Tooltip contract oracle and type/SSR cases that reject baseline and verify the specified props, slot constraints, markup, stable IDs, and browser-global-free render.
- [x] 1.2 Implement `packages/vue/src/tooltip.ts`, export its public types/module, and verify packed build/type tests cover a native trigger and a single-root SHLZ Vue trigger without changing core Tooltip behavior.
- [ ] 1.3 Document the exact props, slot/root constraints, ownership, SSR contract, unsupported modes, and plain HTML compatibility; verify documentation examples type-check against the packed package.

## 2. Lifecycle and consumer evidence

- [x] 2.1 Extend the Vue consumer with stable audit IDs and application-owned reactive content/placement plus conditional mount; verify matching SSR hydration retains both trigger and surface nodes without warnings.
- [x] 2.2 Add focused browser coverage for focus/hover delays, pointer gap, Escape/reopen, pre-existing descriptions, reactive content/placement/offset/multiline updates, two-instance Escape ownership, and native trigger semantics.
- [x] 2.3 Add pending/open/repeated mount-unmount tests that discriminate leaked timers, observers, description IDs, document listeners, and duplicate controllers, and verify the remaining instance behaves once.

## 3. Component gate and delivery proof

- [x] 3.1 Inventory all Vue Tooltip occurrences, add/update the Vue Tooltip manifest, project inventory and occurrence guard, and verify exact executable/live/diagnostic/legacy counts remain classified independently from core Tooltip.
- [x] 3.2 Capture real-interaction focused visual/accessibility evidence for the source-backed surface, typography, caret, keyboard relationship, long multiline content, narrow viewport and edge shift; verify the authoritative SVG remains unchanged.
- [ ] 3.3 Run focused Vue/package/core Tooltip regressions and applicable aggregate checks with logs, then record exact results, manual state walk, limitations, CI and review-thread state.
- [ ] 3.4 Run independent Standards and Spec review, address actionable findings, and create candidate-bound contract, validation, review, conformance and delivery receipts before reporting only the Vue Tooltip component complete.
