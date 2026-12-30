## Context

The existing clean consumer installs four core packages. Vue has separate checks.

## Goals / Non-Goals

Protect public ESM names and common structural type contracts, not asset contents or complete behavioral compatibility.

## Decisions

Store runtime names and declaration inputs from a pinned build rather than querying a live registry. Compare only export-map roots and subpaths. Use TypeScript assignability instead of text equality; check old inputs against new types and new values against old signatures. Test with two compiled fixtures and the real consumer.

## Risks / Trade-offs

Nominal private class members can cause false positives across builds; compare public shapes where necessary. Document limitations and require reviewed baseline updates with version and migration evidence. No consumer migration for the check itself.
