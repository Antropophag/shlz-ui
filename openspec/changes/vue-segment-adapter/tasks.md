## 1. Baseline and contract oracle

- [x] 1.1 After the planning artifacts are committed and pushed, run the repository baseline preflight and verify the receipt binds the clean `feature/vue-segment` head at the approved requirements revision before any implementation mutation.
- [x] 1.2 Add the symmetric packed type/SSR contract oracle for the `ShlzSegment` interface and verify RED rejects the immutable baseline for the declared missing export and GREEN is configured to exercise the same inputs against the candidate.

## 2. Public Segment module

- [x] 2.1 Implement `packages/vue/src/segment.ts`, export the exact `ShlzSegment`, `SegmentProps`, `SegmentOption`, `SegmentIcon`, `SegmentSize`, and `SegmentHandle` interface from `packages/vue/src/index.ts`, document it in `packages/vue/README.md`, and verify package build plus packed positive/negative type cases.
- [x] 2.2 Render the existing fieldset/legend/radio/label/icon class contract with controlled value updates, native event bubbling, disabled/required/form behavior, reactive option replacement, and server-safe markup; verify focused structural and SSR oracle assertions pass without changing framework-neutral Segment styles or source files.

## 3. Consumer and executable evidence

- [x] 3.1 Add one application-owned period-selection composition to `apps/vue-consumer/`, including dynamic options/value, explicit form ownership, unmount/remount controls, long labels, and one stable Vue Segment audit root; verify server render and hydration retain the roots without warnings.
- [x] 3.2 Add focused Vue browser coverage under `tools/playwright-vue/` and verify pointer, Space, Arrow, disabled group/option, required validity, form data, exact native/model event counts, reactive replacement, focus handle, hydration, and remount behavior.
- [x] 3.3 Add the three-size text/icon focused visual matrix and narrow/content-stress fixture, then verify real selected/focus/disabled computed states, source-backed 26/33/41px geometry, decorative icon naming, and reviewed component-local snapshots.

## 4. Audit integration and delivery gates

- [x] 4.1 Create/update the Vue Segment audit manifest and project census, classify every repository occurrence and substitute, connect the shared occurrence guard, record exact observed counts plus manual pointer/Tab/Arrow/Space/disabled/narrow state walk, and verify zero unclassified roots.
- [ ] 4.2 Run focused adapter checks, framework-neutral Segment regressions, package build/pack, applicable aggregate and cross-browser checks, and strict OpenSpec validation; save full logs outside the repository and record exact pass/failure/limitation results.
- [ ] 4.3 Run independent Standards and Spec reviews in fresh contexts, address actionable findings, then create contract, TDD, validation, review, conformance, draft-PR, and delivery receipts for one coherent candidate; verify the remote head, draft state, CI, review threads, and component-specific status without merging.
