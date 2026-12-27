## Context

At 16px, a side-by-side 297-symbol probe compared actual luma with averaged 3× coverage. Vertical chevrons, Edit and both links exceeded 24% relative error in Chromium and Firefox. Two handles exceeded 100% in WebKit. These are selection observations, not universal thresholds.

## Goals / Non-Goals

Protect these seven outliers. Do not modify filled Search, Calendar, Settings or Paperclip paths, introduce new variants or change the current 1em fallback.

## Decisions

Extend the existing generator set by source variant. A trial 1.501 width reduced the large errors without changing paths. Prefer explicit consumer slots to a global minimum or rounding. Verify both framework-neutral hosts and the existing Vue adapter.

## Risks / Trade-offs

The change affects all sizes. The drag-handle error in Chromium at 16px rose from approximately 5% to 6%, while WebKit dropped from 120% to below 1%. Verify separated dots and weight across engines, not numerical identity. Retain the output-name boundary test and compare the old and new sprites.
