## Context

Messages.svg (1504×7405, SHA-256 b61167bf011d15e5956d409d6746b5440cf4417522f1f14d6d27084bfb4b5357) shows static author, time and file artwork. The neutral contract defines bounded semantic lists, not application behavior.

## Goals / Non-Goals

Support keyed native content including grouped adjacency. No editor, synchronization, virtualization or library state.

## Decisions

Use slot composition rather than a message schema. Require label, author, visible time and explicit direction. Render only decorative incoming avatars. Grouping is a boolean per adjacent item. Default body, attachments and meta slots project native actions. Keep empty/loading outside the list. Validate dates with the existing calendar helper plus an explicit minute/second precision zoned timestamp grammar rather than permissive Date parsing. Never infer time from labels. Parent owns sanitization, acknowledgements and read state.

## Risks / Trade-offs

Arbitrary slot markup needs consumer containment. Exercise localized and unbroken content, optional parts, narrow and doubled text, contrast, native input states and identity through hydration. No snapshot updates.
