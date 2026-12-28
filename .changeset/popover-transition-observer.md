---
"@shlz/behaviors": minor
---

Consumers can pass an optional onExpandedChange callback to PopoverController to observe actual open and close transitions. Calling close on a destroyed controller no longer dismisses a replacement controller's panel.
