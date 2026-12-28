## Decisions

Use existing native dialog stacking and floating Escape arbitration. Keep both dialogs and the inline Popover closed in SSR; use Vue-local state. Applying a delivery choice removes the confirmation subtree and restores the surviving launcher. Reopening creates fresh controls.

## Source and validation

Reuse Drawer.svg (580×1460), Modal.svg (794×1496), Popover.svg (1072×1165) and Buttons.svg (3872×1240) through existing adapters, default sizes and styles. Test closed/open, keyboard focus, sequential Escape, removal with panel open, remount and narrow Cyrillic content. This is consumer proof, not component fidelity certification.
