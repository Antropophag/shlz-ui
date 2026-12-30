## Context

Core smoke owns export and API verification; Vue smoke already packs all five packages.

## Goals / Non-Goals

Reuse those checks without changing registry verification or publishing Vue.

## Decisions

Link directly to executable files. Use Vue smoke tarballs in temporary consumers, PHP CLI for server markup and Chromium for runtime evidence rather than parsing Markdown or duplicating export lists.

## Risks / Trade-offs

The browser job needs PHP CLI. One representative runtime version does not prove every peer combination.
