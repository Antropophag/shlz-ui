## 1. Baseline and test-first contract

- [x] 1.1 After the parent commits and pushes these planning artifacts, run the repository baseline preflight on that clean head and verify the baseline receipt binds GitHub #92 V13, `origin/main`, the planning commit, and the synthesized requirements receipt.
- [x] 1.2 Extend the packed-package contract oracle with the immutable Vue Tag scenario matrix, record RED against the baseline or a declared known-bad adapter, and verify invalid variants/action props fail types while supported exports, SSR markup, safe attrs, and hostile runtime attr filtering are asserted symmetrically for GREEN.

## 2. Public module

- [x] 2.1 Add `packages/vue/src/tag.ts` with the exact `TagVariant`, `TagProps`, default-slot, class-mapping, and runtime attr-allowlist interface from `design.md`, then re-export it from `packages/vue/src/index.ts` and verify the focused type/build/SSR checks pass.
- [x] 2.2 Update the Vue consumer documentation for the supported text-only filled/outlined interface and explicit non-goals, then verify examples compile against the packed public package without adding a dependency or changing core Tag CSS.

## 3. Consumer and component evidence

- [x] 3.1 Add a focused Vue consumer Tag composition with filled, outlined, reactive, long-label, and narrow-container cases plus exposed test controls; verify SSR hydration retains roots, prop/slot updates remove stale DOM, repeated mount/unmount is clean, and no interaction handler exists.
- [x] 3.2 Add focused browser accessibility and visual checks for native span semantics, absence from tab/control paths, hostile runtime attr filtering, both source-backed paints, 30px geometry, content-owned width, typography, and stress behavior; verify the focused Vue Tag Playwright suite passes independently of page-level screenshots.
- [x] 3.3 Create the Vue Tag audit manifest, update the project inventory/shared occurrence guard with exact observed classifications and counts, and verify there are no unclassified Vue Tag roots, inert diagnostics, or legacy/native substitutes and no conflation with generic Tag or Person Tag.

## 4. Validation and delivery

- [ ] 4.1 Run the contract GREEN oracle, relevant packed-package/Vue/Tag source and browser regressions, strict OpenSpec checks, and repository validation with full logs saved outside Git; verify every applicable component-gate level has explicit pass or justified N/A evidence.
- [ ] 4.2 Run independent Standards and Spec reviews in fresh context, address all actionable findings, then create conformance and delivery receipts and verify the draft PR head, CI, review threads, exact observed counts, limitations, and unresolved findings before reporting V13 complete; do not merge.
