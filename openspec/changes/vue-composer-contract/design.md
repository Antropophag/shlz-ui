## Context

`docs/components/composer-rich-text-toolbar.md` permits several surfaces. V47 chooses one native textarea to preserve browser multiline editing, naming and form semantics. The core shell, not ShlzTextarea's additional field markup, owns layout.

## Goals / Non-Goals

Specify a draft for a comment form. No rich document, editable HTML, editor replacement slot, formatting, upload, validation engine, submit shortcut, transport, persistence or imperative API. V48 owns public types, adapter, consumer and gate.

## Decisions

- Follow Vue text editing conventions and reuse `controlledTextEditing` per instance for IME. Native edits are requests, not a second store. A declined edit can remain visible until the next render; immediate rollback is not promised.
- Require caller IDs rather than randomness or global counters so external labels and SSR references agree. Use LF strings because native textarea normalizes line endings.
- Supply state to named slots rather than intercepting arbitrary descendants. Parent handlers read the accepted draft and own send, clear, attachment and announcement policy. No dependency on V46 or implicit form.

## Risks / Trade-offs

Callers must reserve derived IDs, apply slot guards and supply matching server/client content. V48 must test native IME and growth in a real consumer; synthetic events only establish ordering. Removing this probe affects no public export.
