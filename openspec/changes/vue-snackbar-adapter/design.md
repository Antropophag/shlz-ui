## Context

The six Number exports in UI Kit – Basic elements.zip prove contours, not timing. V29 defines native controls and content-only announcements.

## Goals / Non-Goals

Support reversible local feedback, not timers, scheduling, queues or global state.

## Decisions

Use required controlled open and title, optional number (default 5), spriteUrl and V29 control conventions. Share the private renderer rather than adding public slots to Notification. A close emits close then update:open(false); action never implicitly closes. Consumers restore focus. Keep exact SVG path data local to the package so it cannot depend on showcase code.

## Risks / Trade-offs

Independent SVG paths may drift; compare all six to the archive. Static frames are decorative; essential information belongs in the title.
