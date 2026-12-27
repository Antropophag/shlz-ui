## Context

The Vue consumer has no anchor fixtures. `Link.svg` records default #253D98, hover #425BA6, pressed #162773 and unavailable #7383BE. `docs/components/link.md` and shared CSS specify 16/21 text and a keyboard outline.

## Goals / Non-Goals

**Goals:** Preserve browser navigation, slot content and app-owned cancellation with a single destination prop.

**Non-Goals:** No router, synthetic click, disabled action, visited variant, URL sanitization or shared CSS changes.

## Decisions

Use a nullable href rather than competing disabled and navigation props. Preserve native anchor fallthrough except conflicting role and disabled semantics. For unavailable text allow only presentation, identity and data attributes. Rerender the actual element instead of emulating a link with ARIA. Expose a nullable anchor/span handle following V06 conventions. No migration needed.

## Risks / Trade-offs

Callers own URL safety and non-interactive slot content. Check typed packed imports, SSR identity, native fragment navigation, cancellation, Tab order, listener removal, focus, real pointer states, active contrast and narrow Cyrillic wrapping.
