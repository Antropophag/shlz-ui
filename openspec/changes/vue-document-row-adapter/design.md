## Context

Document Row is a repository extension, not a recovered SVG. Use docs/components/document-row.md and its existing CSS: 48px decorative file asset column (44px image), truncating content and one 40px command column. No File Row error state or action array fits this pattern.

## Decisions

Require name, href, visual URL and meta. Require modified except in compact mode. Reuse FileRowAction and action(id, MouseEvent); native anchor and button own activation. Expose element and primary refs, filter root attributes. Consumers supply safe URLs and localized text. Verify contrast against both resting and highlighted backgrounds, long names at 240px and independent commands after hydration.
