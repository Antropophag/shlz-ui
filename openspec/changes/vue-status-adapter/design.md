## Context

`shlz-design-source/raw/svg/Status.svg` is the primary visual authority. It establishes 30px pill geometry and observed paint pairs, while `docs/components/status.md` and `packages/styles/components/status-badge.css` preserve nine production paint families and explicitly leave business meanings and live announcements to consumers. Status has no controller or interaction seam. The optional Vue package already uses one module per adapter, explicit root-element handles, packed type/SSR checks, a server-rendered consumer, focused Playwright suites, and the shared audit occurrence guard.

## Goals / Non-Goals

**Goals:** Add one deep Vue module whose small interface selects existing Status presentation, preserves static native semantics, is reactive and SSR-safe, and is verified through the same public seam used by consumers.

**Non-Goals:** No changes to raw SVGs, tokens, Status CSS, core HTML semantics, contrast decisions, business-state taxonomy, controller, transition model, icon/action/dismiss mode, automatic truncation, live-region policy, new dependency, Nuxt feature, or publication.

## Decisions

### Use required `text` and a paint-family union

The public interface is `text: string`, optional `paint: StatusPaint`, and an exposed `StatusHandle.element`. `StatusPaint` is the closed union `blue | green | bright-green | source-blue | orange | purple | cyan | pink | neutral`; `blue` is explicit in the type and also the default. The implementation maps `blue` to the base class and every other value to the existing modifier.

This names presentation rather than business semantics, so applications retain their own state model and mapping. A required string is preferred over an untyped default slot because Status is specifically a text primitive: it prevents icons, controls, or arbitrary structure from silently expanding the contract and makes reactive/SSR equality directly testable. A semantic enum such as success/warning/error was rejected because neither source nor repository contract establishes it.

### Keep the root deliberately non-interactive

Render one `span.shlz-status` with text content. Merge consumer class while preserving the required class and forward only `id`, `style`, and `data-*` attributes; expose the span through the standard Vue handle. Event listeners, `tabindex`, role, and `aria-*` are not forwarded by this adapter. Applications needing announcements own an explicitly scoped surrounding live region, as the core Status contract requires.

Allowing all fallthrough attributes was rejected because it would make a static marker appear to support interaction or silently alter its semantics. Providing no handle was rejected because the established adapter convention gives consumer tests and legitimate focus-independent inspection a stable native seam.

### Reuse existing CSS without a behavior layer

The adapter adds no style or behavior abstraction. It selects the existing base/modifier classes from `@shlz/styles`; Vue remains confined to `@shlz/vue` and does not enter the core. The module performs no browser-global access, generated IDs, mutable singleton state, or mount lifecycle work, so server rendering and matching-input hydration use identical markup.

### Evidence matrix and ownership

- Source integrity: retain `Status.svg` read-only and use the existing source/contrast checks as regression evidence.
- Public interface: extend the packed package/type oracle for valid paints, rejected unknown paints/non-string text, exports, root handle, and server rendering.
- Runtime: add a focused Vue browser suite covering hydration of all nine paints, text/paint prop changes on one root, root-handle identity, and absence of warnings.
- Accessibility: assert plain span semantics, visible non-color-only text, no focusability/implicit live role, and preservation of the existing contrast contract.
- Visual/content stress: compare the nine existing paint/30px geometry families and exercise a long translated label in a narrow application-owned composition without claiming adapter-owned truncation.
- Consumer/census: add one Vue fixture matrix and one live application-owned status occurrence with stable audit IDs; update `docs/component-audits/status.json` and the shared guard classification without re-certifying unrelated native occurrences.
- Review/delivery: because routing marks a new public interface and test-first/review risk, implementation must create contract/TDD, focused validation, independent Standards and Spec review, conformance, PR, and delivery receipts before any completion claim.

## Risks / Trade-offs

- [Paint names could be mistaken for business meanings] → Types, docs, examples, and tests call them paint families and keep mapping consumer-owned.
- [Required text excludes rich inline markup] → This is intentional depth for the established text-only primitive; a future materially different composition requires its own contract.
- [Filtering ARIA and event attributes is stricter than normal Vue fallthrough] → It preserves the static Status seam; application announcements wrap the marker instead of mutating its semantics.
- [Long nowrap labels can exceed a narrow owner] → Preserve the authoritative Status behavior and test the consumer composition; do not invent truncation or wrapping in the adapter.
- [Existing evidence may drift before apply] → Re-run the occurrence census, source checks, and focused baseline after the planning commit and before implementation; material drift re-enters requirements/OpenSpec.

## Migration Plan

This is additive in a private package. Add the module/export and evidence surfaces, then consume it only in the scoped Vue fixture. Rollback removes those additions; existing framework-neutral Status markup and consumers remain unchanged.
