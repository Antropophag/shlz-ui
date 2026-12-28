## 1. Contract-first public adapter

- [x] 1.1 Add RED packed-consumer type and SSR/hydration oracle cases for the exact `PaginationProps`, item/direction unions, `PaginationNavigate`, handle, unsupported totals, and invalid combinations; verify the unchanged baseline fails those new cases for missing exports.
- [x] 1.2 Implement `ShlzPagination` and its public types in `packages/vue`, export them from the package seam, and verify focused type, server-render, hydration, exactly-one-event, and existing Vue package smoke checks pass.

## 2. Consumer and runtime evidence

- [x] 2.1 Add one classified Vue consumer composition with application-owned first/middle/last and ellipsis windows, reactive current/direction replacement, deliberate navigation observation/interception, repeated mount/unmount, stable audit IDs, and verify focused browser assertions pass.
- [x] 2.2 Add focused browser accessibility/runtime coverage for named navigation, exact `aria-current`, native Tab/Enter, uncancelled normal and modifier clicks, disabled non-links, event payloads, and listener teardown; verify the new Playwright spec passes.
- [x] 2.3 Add focused source/visual and responsive evidence for the 40 px states, decorative sprite arrows, current/ellipsis/disabled presentation, and 240 px wrapping; verify snapshots or exact computed geometry against the unchanged Pagination source contract.

## 3. Ownership and component gate

- [x] 3.1 Update Vue documentation and the Pagination audit census/manifest to classify every Vue root and native substitute, distinguish source facts from repository decisions, record app ownership and unsupported modes, and verify the shared occurrence guard reports exact counts with zero unclassified roots.
- [x] 3.2 Run the applicable source-integrity, structural, browser runtime, accessibility, focused visual, consumer integration, responsive/content-stress, SSR, package, and regression checks; record failures and limitations without treating structural or page-level evidence as substitutes.

## 4. Completion

- [x] 4.1 Run independent Standards and Spec review, address actionable findings, then create contract, TDD, validation, review, conformance, draft-PR, and delivery receipts bound to one candidate; verify required CI, remote head, draft state, review threads, exact observed counts, and component-specific handoff before claiming V20 complete.
