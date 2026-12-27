# Vue adapter

`@shlz/vue` is an optional, private, packable workspace. It exports `ShlzAvatar`, `ShlzButton`, `ShlzCheckbox`, `ShlzIcon`, `ShlzInput`, `ShlzLink`, `ShlzPopover`, `ShlzRadio`, `ShlzSwitch` and `ShlzTextarea`; the remaining adapters are tracked in [issue #92](https://github.com/Antropophag/shlz-ui/issues/92). It is not published to a registry. It supports Vue >=3.5.0 <3.6.0, verified with 3.5.42. No Nuxt module, auto-import integration or independent Nuxt verification is included.

## Consumer setup

Install the packed `@shlz/vue`, its `@shlz/behaviors` and `@shlz/icons` dependencies, `@shlz/styles` and its `@shlz/tokens` dependency with compatible Vue. The adapter exports ESM JavaScript and declarations; no consumer SFC compilation of library files is necessary.

```vue
<script setup lang="ts">
import { ShlzButton } from "@shlz/vue";
import "@shlz/styles/shlz.css";
</script>

<template>
  <section class="shlz-scope">
    <ShlzButton variant="primary" @click="save">Save</ShlzButton>
  </section>
</template>
```

The application supplies `save`, fonts and business state. See [Button](button.md) for the source-backed appearance and unsupported states. Native HTML/PHP consumers continue to load the standalone CSS without Vue.

## ShlzInput

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzInput } from "@shlz/vue";
const draft = ref("Initial");
</script>

<template>
  <form class="shlz-scope" @reset.prevent="draft = 'Initial'">
    <ShlzInput
      v-model="draft"
      name="draft"
      label="Draft"
      :error="draft.trim() ? '' : 'Required'"
    />
    <button type="reset">Reset</button>
  </form>
</template>
```

Supply a nonblank `label` (Vue warns in development for empty or whitespace-only labels) and a string `v-model` (`modelValue` / `update:modelValue`). The parent owns validation, accepted edits and reset. Native `input` and `change` listeners receive the original events, including intermediate IME input. The model receives committed text, not partial composition. A parent update does not emit edits. No numeric coercion, model modifiers, masking or Advanced actions are supported.

`type` accepts text (default), email, password, search, tel and url. `size` is large (40px, default) or medium (32px). See [Input](input.md) for the shared layout. Class and style target the label wrapper. Native attributes including `id`, `name`, `form`, `autocomplete`, `disabled`, `readonly`, constraints and listeners target the input. The adapter owns value, naming and invalid state. A nonblank `error` adds a description without replacing existing `aria-describedby` references. Use distinct application IDs and matching SSR props. An `InputHandle` ref exposes the native `element` for focus.

## ShlzTextarea

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzTextarea } from "@shlz/vue";
const comment = ref("First line\nSecond line");
</script>

<template>
  <form class="shlz-scope" @reset.prevent="comment = 'First line\nSecond line'">
    <ShlzTextarea
      v-model="comment"
      name="comment"
      label="Comment"
      maxlength="1200"
      :error="comment.trim() ? '' : 'Required'"
    />
    <button type="reset">Reset</button>
  </form>
</template>
```

`ShlzTextarea` requires a nonblank visible `label` and controlled string `v-model`. It forwards native textarea attributes and listeners, preserves newline content, defers model publication during IME composition and reflects parent replacements without synthetic edits. Class and style target the wrapping field; `id`, `name`, `form`, `maxlength`, `readonly`, `disabled`, `required`, `autocomplete`, `rows`, `wrap`, `aria-*`, data attributes and listeners target the native textarea. A `TextareaHandle` exposes that native `element`.

The parent owns validation, reset, persistence, counter display and any announcements. No size variants, auto-grow, rich text or resize behavior are promised. A nonblank `error` appends a stable description without replacing existing `aria-describedby` references. Matching SSR props preserve native nodes and distinct generated label/error IDs. See [Textarea](textarea.md) for the framework-neutral source-backed composition.

## ShlzAvatar

```vue
<ShlzAvatar :content="{ kind: 'text', text: 'АП' }" />
Анна Петрова
<ShlzAvatar
  :size="40"
  :content="{ kind: 'image', src: photoUrl }"
  label="Анна Петрова"
/>
```

`AvatarProps` requires one `AvatarContent`: short `text` for kind `text`, or a consumer-owned `src` for `image` or `icon`. Pass a numeric size (24, 32 by default, 40 or 64). Omit `label` beside visible identification. Blank labels are decorative; otherwise the trimmed name is on the photo's alt or the text/icon root. The span accepts class, style, id and data attributes, not interaction handlers. Supply a separate control for actions and replace content yourself on load failure. See [Avatar](avatar.md).

## ShlzLink

```vue
<ShlzLink href="#preferences">Настройки доставки</ShlzLink>
<ShlzLink :href="null">История заказов недоступна</ShlzLink>
```

Import `ShlzLink` from `@shlz/vue`. Provide a trusted destination and meaningful, non-interactive default slot content. Native anchor attributes and listeners pass through; the adapter owns the role and availability. Cancel a click in application code if needed. No router integration or URL sanitization is provided. A null or blank `href` renders non-interactive text retaining only id, class, style and data attributes. `LinkHandle.element` follows the current anchor or span. See [Link](link.md).

## ShlzSwitch

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzSwitch } from "@shlz/vue";
const alerts = ref(false);
</script>

<template>
  <section class="shlz-scope">
    <ShlzSwitch
      v-model="alerts"
      label="Уведомления"
      name="alerts"
      value="enabled"
    />
  </section>
</template>
```

Use a nonblank, stable label for an immediate setting. A boolean `v-model` owns checked state; `change` publishes one boolean. Native `input` and `change` listeners and form attributes target the input. Class and style target the label. `SwitchHandle.element` exposes the native input for focus. The caller owns persistence and reset. The checked, enabled control submits its string value. Sizes: `medium` (default 38×20) and `small` (24×14). There is no mixed state. See [Switch](switch.md).

## ShlzRadio

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzRadio } from "@shlz/vue";
const delivery = ref<string | null>(null);
</script>

<template>
  <fieldset class="shlz-scope">
    <legend>Delivery</legend>
    <ShlzRadio v-model="delivery" name="delivery" value="mail" label="Mail" />
    <ShlzRadio
      v-model="delivery"
      name="delivery"
      value="pickup"
      label="Pickup"
    />
  </fieldset>
</template>
```

Use a shared nonblank name and model per group, unique string values and nonblank labels. `null` or an unmatched string clears selection. The application owns the fieldset, legend, reset and validation. Native selection publishes one string from `change`; `input` and `change` listeners receive native events. Parent changes are silent. `RadioHandle.element` exposes the input. Class and style target the label; native form attributes and listeners target the input. See [Radio](radio.md) for native grouping and keyboard behavior.

## ShlzCheckbox

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzCheckbox } from "@shlz/vue";
const accepted = ref(false);
</script>

<template>
  <form class="shlz-scope" @reset.prevent="accepted = false">
    <ShlzCheckbox
      v-model="accepted"
      name="agreement"
      value="accepted"
      label="I accept the processing rules"
    />
    <button type="reset">Reset</button>
  </form>
</template>
```

`ShlzCheckbox` requires a nonblank visible `label` and controlled boolean `v-model`. Native label activation, Space, `input`, `change` and form participation remain browser-owned; the adapter publishes the native checked boolean once from `change`. Parent replacements and application reset do not synthesize edit events. Class and style target the wrapping `label.shlz-choice`; native attributes and listeners target the checkbox. A `CheckboxHandle` exposes the native `element`.

`size` is large (20px, default) or medium (16px). Set the independent `indeterminate` prop for mixed presentation; it updates the native DOM property after mount, does not alter `modelValue`, and is not a third submitted value. The application owns string `value`, grouping, validation, reset, parent/child aggregation and persistence. No array/set model, true/false-value mapping, tri-state model, validation row or switch semantics are included. See [Checkbox](checkbox.md) for the framework-neutral contract.

## ShlzPopover

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzPopover } from "@shlz/vue";
const open = ref(false);
</script>

<template>
  <ShlzPopover v-model="open" placement="bottom-start" aria-label="Actions">
    <template #trigger="{ expanded }">
      {{ expanded ? "Close actions" : "Open actions" }}
    </template>
    <template #default="{ close }">
      <header class="shlz-popover__header">Actions</header>
      <div class="shlz-popover__body shlz-popover__body--fluid">
        <button type="button" @click="close">Done</button>
      </div>
    </template>
  </ShlzPopover>
</template>
```

`ShlzPopover` requires a controlled boolean `v-model`. The parent owns durable open state; trigger activation, Escape, outside pointer dismissal, a descendant `data-shlz-popover-close` control and the slot `close` command request one model update. Parent prop reconciliation is silent. Escape and explicit close restore trigger focus; outside dismissal does not. Opening leaves focus on the native trigger.

The adapter renders one native `button type="button"` followed by one non-modal panel. `triggerAttrs` targets the button but cannot replace its type, disabled state, association, expanded state or controller marker. Fallthrough attributes target the panel, so the consumer owns its optional role and accessible name. The adapter does not add dialog semantics, move or trap focus, teleport the panel or provide Tooltip behavior.

Placements are `top`, `top-start`, `top-end`, `right`, `right-start`, `right-end`, `bottom`, `bottom-start`, `bottom-end`, `left`, `left-start` and `left-end`; the default is `bottom`. Offset defaults to 8 and must be finite and non-negative. The arrow is enabled by default. `PopoverHandle` exposes only the current native `trigger` and `panel` elements. Use an explicit `panelId` when the application needs one; otherwise the adapter generates a hydration-stable association.

Load the shared Popover styles and keep server/client props and slot structure equal during hydration. Initially open SSR markup is visible but receives browser-owned positioning only after mount. The application owns focus entry, nested coordination and persistence. See [Popover](popover.md) for the framework-neutral behavior and appearance contract.

## ShlzIcon

```vue
<ShlzIcon name="search" :sprite-url="spriteUrl" label="Search" />
<ShlzButton icon-only aria-label="Add">
  <ShlzIcon name="plus" :sprite-url="spriteUrl" class="shlz-button__icon" />
</ShlzButton>
```

Import `ShlzIcon` from `@shlz/vue`. Supply an `IconName` and a trusted same-origin `spriteUrl` without a fragment (for example the URL of `@shlz/icons/sprite.svg` emitted by your bundler). Use the same URL on server and client. The application owns hosting. Unknown names, missing assets and interactive SVG content are unsupported.

The optional `label` is trimmed. Empty or absent labels hide the SVG from assistive technology; a nonempty label names an image. Keep button icons decorative and name the button itself. The icon has no keyboard actions, focus or events. Only class, style, id and data attributes pass through. The existing `.shlz-icon` defaults to 1em; the 24×24 viewBoxes of Search1 and Plus 4 describe geometry, not a fixed display size. Narrow containers and long labels must not change that geometry.

## ShlzButton

| Prop     | Values                          | Default |
| -------- | ------------------------------- | ------- |
| variant  | neutral, primary, text          | neutral |
| size     | md (40px), sm (32px), xs (26px) | md      |
| iconOnly | boolean; supported with md/sm   | false   |
| type     | button, submit, reset           | button  |
| disabled | boolean                         | false   |

The default slot supplies text and optional icons. Use `.shlz-button__icon` on an icon child and provide an accessible name for icon-only buttons. Invalid values are unsupported. The public prop type rejects icon-only xs; JavaScript inputs that bypass types are normalized to sm (32px), consistently during SSR and reactive updates. No loading, link-button or v-model interface is supplied.

Native attributes (`name`, `value`, `form`, `aria-*`, `data-*`, etc.), consumer classes/styles and listeners fall through to the single native button. `@click` receives the native event once. Parent changes update props, attrs and slot content. Native disabled and keyboard semantics remain browser-owned. The default type intentionally prevents accidental form submission; set `type="submit"` or `type="reset"` explicitly.

A component ref exposes `element` after mount. Type the ref as `ButtonHandle | null`; `handle?.element?.focus()` accesses the native button. The ref becomes null when the component is removed. No other imperative component API is promised.

## SSR and evidence

Import and render with `createSSRApp` and `vue/server-renderer`; load CSS in the application browser entry. Use matching server/client props and slot content for hydration. Button, Icon and Popover import and render without browser globals. Popover preserves explicit IDs or generates stable associated IDs.

The small consumer in `apps/vue-consumer/` is an executable form/lifecycle example. Run `npm run generate && npm run build:packages && node apps/vue-consumer/server.mjs`, then visit localhost port 4175. This is a local development/test server, not deployment infrastructure.

`npm run test:vue` verifies packed consumption, TypeScript, independent server renders, hydration DOM identity, native events/forms, reactive state, mount/unmount, source paints, sizes and narrow content. Vue occurrences have separate manifests `docs/component-audits/vue-button.json`, `docs/component-audits/vue-checkbox.json`, `docs/component-audits/vue-icon.json`, `docs/component-audits/vue-input.json`, `docs/component-audits/vue-link.json`, `docs/component-audits/vue-popover.json`, `docs/component-audits/vue-radio.json`, `docs/component-audits/vue-switch.json` and `docs/component-audits/vue-textarea.json` so existing Showcase census expectations remain scoped to their own surfaces. Parent component manifests link adapter evidence; neither manifest certifies another component.
