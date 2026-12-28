## 1. Contract-first evidence

- [x] 1.1 Re-attest the three Empty State entries in `UI Kit – Basic elements.zip`, inventory every repository occurrence/substitute, and record the baseline counts before code changes.
- [x] 1.2 Add failing packed-consumer type and SSR oracle coverage for the closed variant (`fluid`, `simple`, `customize`, `basic`), heading-level (`2`–`6`), visual-mode (`decorative`, `named`), and region-presence (`absent`, `present`) sets; verify RED against the immutable baseline with the same oracle planned for GREEN.

## 2. Public Vue module

- [x] 2.1 Implement and export the typed `ShlzEmptyState`, named slots, semantic wrappers, native div forwarding, and `EmptyStateHandle`; verify the package build and packed declaration tests accept every supported interface member and reject unsupported variants, levels, and slots.
- [x] 2.2 Document the exact Vue interface, visual naming rule, fluid-versus-source-backed content guidance, and consumer ownership; verify documentation examples type-check against the packed package.

## 3. Consumer and component evidence

- [x] 3.1 Add one SSR/hydrated Vue consumer composition with stable audit IDs for the source matrix and application-owned empty-results flow; verify root retention, reactive variant/heading/slot replacement, mount/unmount, and exactly one nested native action activation.
- [x] 3.2 Add focused browser evidence for heading/paragraph semantics, decorative and named visuals, optional wrapper omission, exact Simple/Customize/Basic geometry, and fluid narrow/long-content behavior at 200 percent text; verify no hydration warning, duplicate accessible image, clipping, or horizontal page overflow.
- [x] 3.3 Update the Empty State manifest and shared occurrence guard with exact Vue fixture/live-consumer counts and evidence dispositions; verify zero unclassified, duplicate, or inert Vue occurrences and preserve existing core evidence.

## 4. Validation and delivery

- [x] 4.1 Run focused unit/type/build/SSR/browser/accessibility/visual/consumer checks, the unchanged core Empty State regressions, and the repository-required aggregate checks; inspect snapshots and record exact results, limitations, and source integrity.
- [x] 4.2 Run independent Standards and Spec reviews, address all actionable findings, then create contract, validation, review, conformance, and draft-PR delivery receipts bound to the same candidate; verify required CI and review threads while leaving merge user-owned.
