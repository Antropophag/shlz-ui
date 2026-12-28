## 1. Contract-first core seam

- [x] 1.1 Extend `PopoverController` with the optional expanded-transition callback, add failing-then-passing behavior tests for every transition and unchanged legacy construction/enhancement, and verify the focused behavior test command passes.
- [x] 1.2 Add the twelve-member `vue-popover.placement` contract oracle and packed positive/negative TypeScript fixtures for props, owned trigger attributes, scoped slots, handle, dependency closure, and server-safe import; verify RED against the immutable baseline before implementing the adapter.

## 2. Vue adapter

- [x] 2.1 Implement and export `ShlzPopover` and its public types, declare `@shlz/behaviors` as a packed dependency, and verify package build plus the packed consumer oracle pass outside the workspace.
- [x] 2.2 Verify controlled accepted/rejected updates, silent prop reconciliation, reactive placement/offset/disabled/content/attrs, explicit close, Escape, outside pointer, multiple-open ordering, and exact single-event behavior in focused browser tests.
- [x] 2.3 Verify closed/open server rendering and hydration node identity, generated and explicit IDs, no hydration warnings, repeated mount/unmount, destroyed-instance isolation, and one interaction path after remount.

## 3. Consumer and component evidence

- [x] 3.1 Add one application-owned Vue consumer flow plus placement, edge, scrolling, narrow, long-content, focus, disabled, and conditional lifecycle fixtures with stable audit IDs; verify the focused runtime, accessibility, real-interaction, visual, and responsive checks pass.
- [x] 3.2 Create the Vue Popover audit manifest, update the existing Popover manifest/project census and Vue documentation, classify every repository occurrence, record exact observed counts and manual state walk, and verify the shared occurrence guard reports no unclassified roots or substitutes.

## 4. Validation and delivery

- [x] 4.1 Run source integrity, formatting/lint, unit, package build, packed consumer, focused Vue/core Popover browser and visual checks, then the applicable repository aggregate; inspect snapshots and retain complete logs outside the planning artifacts.
- [x] 4.2 Run independent Standards and Spec reviews, address all actionable findings, regenerate candidate-bound contract/TDD/validation/conformance/delivery receipts, verify draft PR head/CI/review-thread state, and leave the PR open for the user-owned merge decision.
