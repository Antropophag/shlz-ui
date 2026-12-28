## 1. Baseline and contract proof

- [x] 1.1 After the parent commits and pushes these planning artifacts, create the clean harness baseline from the approved requirements receipt and verify it binds the V19 branch, current `origin/main`, and planning commit before any implementation edit.
- [x] 1.2 Add failing packed-package type/SSR/runtime oracles for the exported interface, invalid item sets, controlled event behavior, deterministic relationships, and controller-free server rendering; verify the immutable baseline or declared known-bad adapter fails the same contract oracle used for the candidate.

## 2. Public adapter

- [x] 2.1 Implement `packages/vue/src/tabs.ts` and barrel/docs exports with the exact controlled items/model/variant/slots/root-handle interface, fail-closed validation, native buttons, scoped ARIA relationships, and no `TabsController`; verify focused package build, declaration, and server-render tests pass.
- [x] 2.2 Implement pointer and horizontal automatic-activation keyboard behavior with disabled skipping and controlled update semantics; verify focused tests cover click, wrap, Home/End, prop-driven selection, reactive item replacement, and no duplicate or prop-induced emits.

## 3. Consumer and component evidence

- [x] 3.1 Add one application-owned Vue consumer composition plus a bounded three-family fixture with stable audit ids and repeated mount/unmount controls; verify SSR hydration retains roots and a remount produces exactly one response per interaction.
- [x] 3.2 Add the independent `vue-tabs` audit manifest/occurrence guard and focused browser coverage for source geometry, real hover/focus/disabled paint, ARIA/focus behavior, custom slots, reactive content, 320px long-content stress, and observed occurrence counts; verify every applicable component-gate evidence level and manual state walk is recorded without changing the core Tabs verdict.

## 4. Validation and delivery

- [x] 4.1 Run focused Vue package, packed consumer, SSR, browser, accessibility, visual, core Tabs regression, and audit checks, then `npm run check`; inspect snapshots and save concise results/limitations in the validation and contract receipts.
- [x] 4.2 Run independent Standards and Spec reviews, resolve all scope-local findings, create conformance and delivery receipts, and verify an open draft PR at the planned head with CI/review-thread state reported; leave merge and package publication to the user.
