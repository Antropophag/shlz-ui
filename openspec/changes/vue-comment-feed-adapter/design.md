## Context

Комментарии.svg (8480×2830, verified SHA per docs/component-audits/comment-feed-contract.md) and docs/components/comment-feed.md establish a single stream. Use the existing 32px avatar, 16px separation and 229px file geometry.

## Goals / Non-Goals

Expose structure, not storage, authorization, timers, editor, submission logic or upload. No controller or new styles.

## Decisions

ShlzCommentFeed renders a labelled ol with caller-keyed default children. ShlzCommentItem takes author, time, optional datetime and emphasis. Optional avatar (decorative), attachments, summary and actions slots surround default body content. Prefer slots over arrays to avoid prescribing identity or content. Empty/loading/error, composer and feedback are sibling consumer content, not fake comments. Consumer owns focus and action semantics. Plain strings escape through Vue; sanitize rich content upstream.

## Risks / Trade-offs

Slots permit invalid children: document native structure and test a real consumer. Exercise default, populated, added, own actions, reply, suggestions and deleted/undo composition plus absent content, long text and narrow enlarged display. No reliance on browser globals or shared state.
