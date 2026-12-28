## Context

Notification.svg (584×1802) and the existing Notification source ledger establish Default, Error and With button 384×58 pills with 29px radius. The existing CSS also supports light paint, wrapping, disabled and focus-visible controls. Neither announcement policy nor lifetime follows from paint.

## Goals / Non-Goals

Reuse CSS and normalized decorative icons; keep state, placement, dismissal, focus return and business logic local. No service, queue, countdown or V30.

## Decisions

Use escaped text props, a status or alert on content only, and independently optional native action and close siblings with nonblank names. Restrict root attributes to id, class, style and data attributes. This prevents accidental duplicate live regions and form submits. Use a single static render path for SSR and hydration.

## Risks / Trade-offs

Live region delivery depends on assistive technology; test semantics and updates, not speech. Verify unbroken translated text and actions at 320px, alongside original desktop geometry and keyboard controls.
