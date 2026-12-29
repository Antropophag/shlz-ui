## Context

Dashboard.svg and the existing Bar Chart source matrix govern grouped geometry, palette and inspection. The core controller owns all interactive descendants. Vue must not reconcile those nodes.

## Goals / Non-Goals

Reuse validated one-to-eight series data, five content labels and controller updates. No fetching, empty-state policy or chart library.

## Decisions

Use an empty stable controller host alongside a server-rendered text list hidden after mount. Unlike raw HTML or rebuilding the SSR tree, this preserves node identity and leaves escaped data without JS. Post-flush updates read patched labels. Treat data as immutable replacements. Forward user visibility changes, not prop echoes.

## Risks / Trade-offs

Extra fallback markup buys no-script access. Check default, zero, hidden, focused, inspected, dismissed, table, replacement and remount at desktop and narrow doubled content. Preserve source colors; use text and pressed state independently of paint.
