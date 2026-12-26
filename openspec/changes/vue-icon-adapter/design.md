## Context

V01–V02 provide a Vue package and SSR consumer. The core already owns icon geometry, compatibility aliases and sprite IDs. The user delegated adapter interface decisions for issue #92.

## Goals / Non-Goals

**Goals:** One additive named export, deterministic server output and a single source of accessible naming.

**Non-Goals:** Asset hosting, new visual tokens, controls, runtime fetching or changes to Button.

## Decisions

Use `iconHref`, `iconViewBox` and `IconName` from the package root. Require `spriteUrl` rather than importing a bundler-specific URL or configuring a global provider. Applications can use their hashed deployment URLs without server-side asset loaders. No migration for existing callers.

Render SVG/use with Vue and the existing CSS class. Keep presentation attributes such as class and style, but prevent fallthrough from overriding geometry, focus or naming. Prefer a trimmed label over separate decorative and accessible flags that could conflict. A named Button owns its text alternative; its icon remains decorative.

## Risks / Trade-offs

- A wrong URL produces an empty icon. Document same-origin hosting and verify nonempty geometry and focused visual parity against a plain sprite rendering in the consumer.
- Check the packed package outside the workspace for runtime and type resolution. Cover both naming modes, prop changes, compatibility names, narrow layouts, long labels and SSR hydration. Record source references, occurrence inventory and audit evidence independently of Button.
