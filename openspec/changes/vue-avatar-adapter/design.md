## Context

`Avatar.svg` and `docs/components/avatar.md` establish circular 24, 32, 40 and 64px roots. Text uses #DFE2F0 and icons #BFBFBF. No Vue Avatar or native Vue image substitute exists at baseline.

## Goals / Non-Goals

**Goals:** Accessible single-content rendering using existing CSS and application data.

**Non-Goals:** No automatic initials, fetch or fallback policy, controls, shape variants, badges or privacy policy.

## Decisions

Use one discriminated `content` object rather than competing slots and optional props. The consumer passes short initials or an asset URL. Place the accessible name on the image for photos and on the root for text/icons. Keep only class, style, id and data attributes on the non-interactive root. This is additive and uses no new dependencies.

## Risks / Trade-offs

Check all twelve combinations, including actual image loads and crop, via an SSR consumer. A labeled matrix exercises the standalone semantics while a profile with visible name uses decorative content. Validate reactive replacement, narrow layout and long names, and distinguish Avatar-owned images from standalone Vue Icon occurrences.
