## Context

Комментарии.svg (8480×2830, verified SHA per docs/component-audits/comment-feed-contract.md) and docs/components/comment-feed.md establish a single stream. Use the existing 32px avatar, 16px separation and 229px file geometry.

## Goals / Non-Goals

Expose structure, not storage, authorization, timers, editor, submission logic or upload. No controller, shared stylesheet changes or new tokens.

## Decisions

ShlzCommentFeed renders a labelled ol with caller-keyed default children. ShlzCommentItem takes author, time, optional datetime and emphasis. Optional avatar (decorative), attachments, summary and actions slots surround default body content. Prefer slots over arrays to avoid prescribing identity or content. Empty/loading/error, composer and feedback are sibling consumer content, not fake comments. Consumer owns focus and action semantics. Plain strings escape through Vue; sanitize rich content upstream.

Use native time only with a caller-provided calendar date (exact YYYY-MM-DD, years 0001–9999) verified by the existing timezone-independent `isIsoDate` from `@shlz/behaviors`; otherwise display the relative label as text in a span. Never infer a date from localized text or the server clock.

The only adapter layout rule spans the actions wrapper over the full existing grid. Without this placement the next grid child falls into the 32px avatar track, clipping controls at 320px with doubled text. The ticket alone reserves space for the existing negative emphasis margins on wide screens, wraps its own buttons and gives them visible focus and held-pointer paint under `#ticket-comments`. These consumer decisions are not new shared states or stylesheet rules. The ticket composes ShlzTextarea and owns its draft.

## Risks / Trade-offs

Slots permit invalid children: document native structure and test a real consumer. Exercise default, populated, added, own actions, reply, suggestions and deleted/undo composition plus absent content, long text and narrow enlarged display. No reliance on browser globals or shared state.
