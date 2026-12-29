# @shlz/vue

Optional SHLZ Vue 3.5 adapter. Private and packable; not published to a registry. Install local tarballs for `@shlz/vue`, `@shlz/styles`, `@shlz/tokens`, `@shlz/icons` and `@shlz/behaviors` from the same commit together with Vue `3.5.42`. The declared peer range is `>=3.5.0 <3.6.0`, but `3.5.0` has [known type and SSR check failures](https://github.com/Antropophag/shlz-ui/issues/194). The four core packages share the exact version pinned by this adapter’s `@shlz/styles` peer dependency, not necessarily the adapter’s own version. See the [consumer guide](https://github.com/Antropophag/shlz-ui/blob/main/docs/components/vue.md) for packing commands and the API reference for all 42 components. The examples below cover a subset.

```js
import { ShlzButton } from "@shlz/vue";
import "@shlz/styles/shlz.css";
```

Render inside `.shlz-scope`. `ShlzButton` accepts `variant` (neutral/primary/text), `size` (md/sm/xs), `iconOnly`, `type` (button/submit/reset) and `disabled`. It renders native slot content and forwards native attrs/listeners. Icon-only is supported at md/sm and requires an accessible name. A component ref exposes its native `element`.

`ShlzInput` uses a string `v-model` and mandatory visible `label`. Supply a nonblank `error` to link an error description. The parent owns form reset and validation. `size` is large or medium. `InputHandle.element` exposes the native input for focus.

`ShlzTextarea` applies the same controlled string, visible-label and application-owned error/reset conventions to multiline plain text. Native textarea attributes such as `maxlength`, `readonly`, `disabled`, `rows` and `wrap` pass through. Counters and auto-grow are not included. `TextareaHandle.element` exposes the native textarea.

`ShlzSegment` renders a controlled, same-name native radio group from a non-empty `options` tuple. Supply nonblank `label`, `name`, option values and visible labels; `modelValue` is a string or `null`. Sizes are `small`, `medium` (default) and `large`. The browser owns radio keyboard behavior, constraint validation and form data; the application owns the selected value, option replacement, persistence and responsive placement. Optional icons use an application-owned `@shlz/icons` sprite URL and remain decorative. `SegmentHandle.element` exposes the root fieldset.

`ShlzIcon` accepts a typed `name`, an application-owned same-origin `spriteUrl` for `@shlz/icons/sprite.svg` and an optional `label`. Without a nonblank label the icon is decorative. Name the parent button instead of its icon. No loading state, model, Nuxt module or publication workflow is included. Matching-input SSR/hydration is supported. Vue and SHLZ styles are peers. See `docs/components/vue.md` in the repository for the consumer contract and evidence.

`ShlzTable` requires a meaningful text `caption`, renders native `head` and default row slots, and forwards native table attributes and listeners. The application owns valid rows, stable keys, heading scopes, cells and empty content. Its named focusable wrapper provides local horizontal overflow; no data-grid behavior or data model is included. `TableHandle.element` exposes the native table.

The prop type rejects `iconOnly: true` with `size: "xs"`. JavaScript inputs combining them render the supported `sm` icon-only size, including SSR and reactive updates.
