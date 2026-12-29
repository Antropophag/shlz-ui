## Context

Messages.svg and Planner.svg digests match composer-rich-text-toolbar-source.json. Artwork anchors the composition, not keyboard behavior. The core toolbar CSS and docs/components/composer-rich-text-toolbar.md govern grouped icon buttons.

## Goals / Non-Goals

Reuse native buttons and decorative sprite icons. No editor, shortcuts, selection, internal toggling or persistence.

## Decisions

Use typed readonly groups with stable keys rather than arbitrary slots so native semantics, disabled guards and hydration are uniform. Omitted pressed means a momentary command. The app supplies its trusted sprite URL, labels and unique IDs. Native Tab rather than roving focus preserves the core contract.

## Risks / Trade-offs

Groups are indivisible. Use short groups fitting the available width; test wrapping at narrow widths with long localized names and measured doubled text. Verify rest, hover, down, focus, toggled, individually unavailable and globally disabled commands, contrast, application updates, isolated requests and retained hydration nodes. No reference updates.
