# Vue adapter

`@shlz/vue` is an optional, private ESM adapter with TypeScript declarations. It is not published to a registry. Vue `>=3.5.0 <3.6.0` and the exact `@shlz/styles` version in [the adapter manifest](../../packages/vue/package.json) are peers. The external smoke checks the same tarballs with Vue `3.5.0` and `3.5.42` using TypeScript `5.9.2`; this is not a test of every peer version. The build uses the minimum Vue declarations so that generated component types do not require newer generic parameters. Runtime imports still resolve to the consumer’s Vue. There is no Nuxt module, auto-import integration or independent Nuxt verification.

## Consumer setup

Build all five tarballs from the same commit. The private adapter is versioned separately from the four core packages. Match the core version to the adapter’s `@shlz/styles` peer, not to the version of `@shlz/vue` itself. From the repository root, check both versions and pack into a fresh directory:

```sh
npm ci
npm run build
node -e 'const p = require("./packages/vue/package.json"); console.log({ adapter: p.version, core: p.peerDependencies["@shlz/styles"] })'
out=$(mktemp -d)
for package in tokens styles icons behaviors vue; do
  (cd "packages/$package" && npm pack --pack-destination "$out")
done
```

In the same shell, switch to your external application directory and run:

```sh
npm install vue@3.5.42 "$out"/*.tgz
```

Install together: the adapter depends on `@shlz/behaviors` and `@shlz/icons`, and styles depend on `@shlz/tokens`. Keep the tarballs available at stable paths if your lockfile refers to them. Import CSS once in the browser entry and place components inside `.shlz-scope`. Library files do not require SFC compilation.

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

### Multiple SSR roots in one document

Vue’s `useId()` sequence starts over for each app. Two independent apps using the default prefix can produce duplicate IDs, so `ShlzSelect` cannot safely resolve its listbox and may refuse to open. Give each app a **different** `app.config.idPrefix`, using the **same prefix for that root on the server and client**. A stable mount point ID works; a random value or mount order does not.

```js
// Shared by the server and browser entries
import { createSSRApp } from "vue";
import { ShlzSelect } from "@shlz/vue";

export function createFilter(rootId) {
  const app = createSSRApp(ShlzSelect, {
    label: `Status (${rootId})`,
    modelValue: "new",
    options: [
      { value: "", label: "All" },
      { value: "new", label: "New" },
    ],
  });
  app.config.idPrefix = rootId;
  return app;
}
```

```js
// Server: include both fragments in the same document.
import { renderToString } from "vue/server-renderer";
import { createFilter } from "./filter.js";

const fragments = await Promise.all(
  ["orders", "returns"].map(
    async (id) =>
      `<div class="shlz-scope" id="${id}">${await renderToString(createFilter(id))}</div>`,
  ),
);
```

```js
// Browser: hydrate each fragment separately.
import { createFilter } from "./filter.js";

for (const id of ["orders", "returns"]) createFilter(id).mount(`#${id}`);
```

The prefix affects Vue-generated IDs only. Keep explicit IDs unique across the entire document too.

## Component index

Follow the export links for examples, valid combinations and limits. These are key inputs, not exhaustive prop lists. `model` means `modelValue` plus `update:modelValue` (`v-model`). Events below are component events, not native listeners such as Button's `@click`. A dash means no component event or no supported slot, respectively. `defineTooltipProps` is a helper, not a component.

| Export                                      | Key inputs                                                            | Events                           | Slots                                 |
| ------------------------------------------- | --------------------------------------------------------------------- | -------------------------------- | ------------------------------------- |
| [ShlzAvatar](#shlzavatar)                   | content, size, label                                                  | —                                | —                                     |
| [ShlzBadge](#shlzbadge)                     | kind, content, tone                                                   | —                                | —                                     |
| [ShlzButton](#shlzbutton)                   | variant, size, iconOnly, disabled                                     | —                                | default                               |
| [ShlzCalendarGrid](#shlzcalendargrid)       | expandedIds                                                           | disclosure                       | default ({ isExpanded })              |
| [ShlzDatePicker](#shlzdatepicker)           | id, mode, model, label, calendarLabel                                 | update:modelValue                | —                                     |
| [ShlzCheckbox](#shlzcheckbox)               | label, boolean model                                                  | update:modelValue                | —                                     |
| [ShlzDocumentRow](#shlzdocumentrow)         | name, href, visual, meta, modified or compact, action                 | action                           | —                                     |
| [ShlzDrawer](#drawer)                       | title, boolean model                                                  | update:modelValue, cancel, close | default, footer                       |
| [ShlzDropdownMenu](#shlzdropdownmenu)       | label, items                                                          | command                          | item                                  |
| [ShlzEmptyState](#shlzemptystate)           | variant, headingLevel                                                 | —                                | visual, title, description, actions   |
| [ShlzFileRow](#shlzfilerow)                 | name, href, visual, actions                                           | action                           | —                                     |
| [ShlzHistoryTimeline](#shlzhistorytimeline) | label                                                                 | —                                | default                               |
| [ShlzHistoryPeriod](#shlzhistoryperiod)     | periodId, label                                                       | —                                | —                                     |
| [ShlzHistoryEntry](#shlzhistoryentry)       | kind, periodId, actor, action, time, datetime                         | —                                | default and named payloads below      |
| [ShlzMessageThread](#shlzmessagethread)     | label                                                                 | —                                | default                               |
| [ShlzMessageItem](#shlzmessageitem)         | direction, author, time, datetime, grouped                            | —                                | default, avatar, attachments, meta    |
| [ShlzCommentFeed](#shlzcommentfeed)         | label                                                                 | —                                | default                               |
| [ShlzCommentItem](#shlzcommentitem)         | author, time, datetime, emphasis                                      | —                                | default + four optional slots         |
| [ShlzPlannerSchedule](#shlzplannerschedule) | label, days, slots, events, selectedId                                | select                           | —                                     |
| [ShlzFileUpload](#shlzfileupload)           | id, label, spriteUrl, files, disabled, error, removeLabel             | select, remove                   | —                                     |
| [ShlzIcon](#shlzicon)                       | name, spriteUrl, label                                                | —                                | —                                     |
| [ShlzInput](#shlzinput)                     | label, string model, error                                            | update:modelValue                | —                                     |
| [ShlzLink](#shlzlink)                       | href                                                                  | —                                | default                               |
| [ShlzModal](#shlzmodal)                     | title, boolean model                                                  | update:modelValue, cancel, close | default, footer                       |
| [ShlzNotification](#notification)           | title, spriteUrl, message, actionLabel, closeLabel                    | action, close                    | —                                     |
| [ShlzPagination](#shlzpagination)           | label, spriteUrl, current, items, previous, next                      | navigate                         | —                                     |
| [ShlzPersonTag](#person-tag-v14)            | name, avatarSrc, remove                                               | remove                           | —                                     |
| [ShlzPopover](#shlzpopover)                 | boolean model, panelId, role                                          | update:modelValue                | trigger, default                      |
| [ShlzRadio](#shlzradio)                     | label, name, value, nullable string model                             | update:modelValue                | —                                     |
| [ShlzSegment](#shlzsegment)                 | label, name, options, nullable string model                           | update:modelValue                | —                                     |
| [ShlzSelect](#shlzselect)                   | label, options, string model, error                                   | update:modelValue                | —                                     |
| [ShlzSnackbar](#controlled-snackbar)        | open, title, spriteUrl, number                                        | update:open, action, close       | —                                     |
| [ShlzStatus](#status)                       | text, paint                                                           | —                                | —                                     |
| [ShlzSwitch](#shlzswitch)                   | label, boolean model                                                  | update:modelValue                | —                                     |
| [ShlzTable](#shlztable)                     | caption                                                               | —                                | head, default                         |
| [ShlzTabs](#shlztabs)                       | items, ariaLabel, model                                               | update:modelValue                | tab, default                          |
| [ShlzTag](#shlztag)                         | variant                                                               | —                                | default                               |
| [ShlzBarChart](#shlzbarchart)               | data, plotLabel, legendLabel, tableLabel, tableCaption, categoryLabel | visibilityChange                 | none                                  |
| [ShlzRichTextToolbar](#shlzrichtexttoolbar) | label, spriteUrl, groups, disabled                                    | command                          | none                                  |
| [ShlzComposer](#shlzcomposer)               | id, label, modelValue, help, disabled, readonly, invalid              | update:modelValue                | toolbar, attachments, status, actions |
| [ShlzTextarea](#shlztextarea)               | label, string model, error                                            | update:modelValue                | —                                     |
| [ShlzTooltip](#shlztooltip)                 | content, placement                                                    | —                                | default                               |

## Plain HTML and PHP

For server-generated HTML, omit Vue and the adapter. Serve `@shlz/styles/shlz.css` as a static asset and link it on the page. Use native markup inside the same scope:

```html
<link rel="stylesheet" href="/assets/shlz.css" />
<section class="shlz-scope">
  <button type="button" class="shlz-button">Save</button>
</section>
```

Use standalone `@shlz/behaviors` for interactive widgets, not on nodes already managed by the adapter. After the build, `npm run test:packages` checks standalone modules and assets in a clean project without Vue; it does not execute PHP. `npm run test:vue` separately installs the five tarballs in a temporary project for type and SSR checks before running the browser suite.

## ShlzDatePicker

The [Date Picker](date-picker-calendar.md) controller owns editing, localized parsing, keyboard navigation and the popup. This is not a Calendar Grid. See the [delivery form](../../apps/vue-consumer/delivery-date.js).

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzDatePicker } from "@shlz/vue";
const period = ref<{ start: string; end: string } | null>(null);
</script>

<template>
  <ShlzDatePicker
    id="period"
    v-model="period"
    mode="range"
    label="Start"
    end-label="End"
    calendar-label="Period"
    start-name="from"
    end-name="to"
    visible-month="2026-08"
    locale="en-US"
  />
</template>
```

`DatePickerProps` discriminates `single` (ISO YYYY-MM-DD or `""`, optional `name`) from `range` (ordered ISO endpoints or `null`, required `endLabel`, optional `startName` and `endName`). Provide a unique, stable `id` per host. SSR emits an empty div; fields and native form values exist only after mount. Only `data-*` attributes pass through. Do not mount another controller inside.

Each committed picker change requests one update. Accept synchronously or leave the model unchanged to refuse; after Vue flush the parent wins. A provisional calendar start emits nothing. A first range field can request `null` while preserving the editable endpoint. Native reset discards drafts and restores the current model, not the initial prop. Change the model yourself to clear it. External changes or new options close the popup and rebuild controls, retaining field or trigger focus when enabled.

Use `size` (large/medium), `visibleMonth`, `monthCount` (1/2), `locale`, `disabled`, `readOnly`, `required`, ISO `min`/`max` and `isDateDisabled` as in the controller. Replace the predicate when policy changes. New constraints restrict edits without rewriting an existing parent selection. No slots, timezone conversion or standalone Calendar export.

## ShlzCalendarGrid

The [Calendar Grid](calendar-grid.md) wrapper owns scrolling and one disclosure controller per mount. Supply the entire native table in the scoped default slot. See the [delivery consumer](../../apps/vue-consumer/calendar-grid.js) for complete header associations and both disclosure kinds.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzCalendarGrid, type CalendarGridDisclosureDetail } from "@shlz/vue";
import DeliveryTable from "./DeliveryTable.vue";

const expandedIds = ref<readonly string[]>([]);
function request({ id, expanded }: CalendarGridDisclosureDetail) {
  expandedIds.value = expanded
    ? [...expandedIds.value, id]
    : expandedIds.value.filter((key) => key !== id);
}
</script>

<template>
  <ShlzCalendarGrid
    v-slot="{ isExpanded }"
    :expanded-ids="expandedIds"
    @disclosure="request"
  >
    <DeliveryTable :is-expanded="isExpanded" />
  </ShlzCalendarGrid>
</template>
```

`DeliveryTable` is application code. For each stable, document-unique target ID use one native `type="button"` with `data-shlz-calendar-grid-disclosure="row"` or `"cell"`, `:aria-controls="id"` and `:aria-expanded="isExpanded(id)"`; set `:id="id" :hidden="!isExpanded(id)"` on the target. Keep the table, IDs and initial `expandedIds` identical across SSR and hydration. Do not separately enhance this wrapper. `disclosure` requests `{ kind: "row" | "cell", id: string, expanded: boolean }`; ignore it to reject. After the Vue flush the parent wins even on rejection. No date calculation, selection, grid navigation or virtualization is provided.

## ShlzTable

```vue
<script setup lang="ts">
import { ShlzTable } from "@shlz/vue";
const rows = [{ id: "request-1", title: "Access request", owner: "Anna" }];
</script>

<template>
  <ShlzTable caption="Requests" class="requests-table">
    <template #head>
      <tr>
        <th scope="col">Request</th>
        <th scope="col">Owner</th>
      </tr>
    </template>
    <tr v-for="row in rows" :key="row.id">
      <td>{{ row.title }}</td>
      <td>{{ row.owner }}</td>
    </tr>
  </ShlzTable>
</template>
```

Supply a meaningful plain-text caption and native `tr`, scoped `th` and `td` slot content. The adapter always renders `table.shlz-table`, `caption`, `thead.shlz-table__head` and `tbody` inside a caption-named, keyboard-focusable `.shlz-table-wrap` region. Native table attributes, listeners and classes target the table; a component ref exposes it as `TableHandle.element`. The application owns stable row keys, data updates, controls, empty content and valid table children. Sorting, selection, editing, fetching, virtualization, generated columns and grid-style arrow navigation are outside the contract. See [Table](table.md) for source-backed cell classes and visual states.

## ShlzTabs

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzTabs, type TabsItem } from "@shlz/vue";

const items: readonly TabsItem[] = [
  { id: "summary", label: "Сводка" },
  { id: "delivery", label: "Доставка" },
  { id: "archive", label: "Архив", disabled: true },
];
const selected = ref("summary");
</script>

<template>
  <ShlzTabs
    v-model="selected"
    :items="items"
    aria-label="Разделы заказа"
    variant="underline"
  >
    <template #tab="{ item, selected: active }">
      {{ active ? "●" : "○" }} {{ item.label }}
    </template>
    <template #default="{ item }">Панель {{ item.label }}</template>
  </ShlzTabs>
</template>
```

`ShlzTabs` requires a nonempty readonly item collection, a nonblank unique `id` and `label` for every item, at least one enabled item, a controlled `modelValue` identifying an enabled item, and a nonblank `ariaLabel`. Invalid runtime input throws `TypeError`. The variants are `underline` (default), `pill` and `boxed`. The adapter renders native button tabs and mounted panels, hiding each unselected panel without destroying its local state.

The application owns the items, selected identity and panel data. Pointer activation and Arrow Left/Right, Home and End request one `update:modelValue`; the rendered selection changes only when the parent supplies the new model. Disabled tabs are skipped. The `tab` and default scoped slots receive `{ item, selected }`; `item.label` remains the accessible tab name even with custom visual content. Native root attributes and listeners target the single `.shlz-tabs` root, and `TabsHandle.element` exposes that root.

Server rendering uses deterministic root-scoped tab/panel relationships for matching input and does not instantiate `TabsController` or access browser globals. Use identical server and client input for hydration. Overflow, wrapping, routing, persistence, asynchronous data and lazy panel mounting remain consumer-owned. See [Tabs](tabs.md) for the framework-neutral visual and interaction contract.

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

## ShlzBarChart

```vue
<script setup lang="ts">
import { ShlzBarChart, type BarChartData } from "@shlz/vue";
const data: BarChartData = {
  categories: [{ id: "mon", label: "Monday" }],
  series: [
    {
      id: "open",
      label: "Opened",
      values: [{ categoryId: "mon", value: 3, displayValue: "3 requests" }],
    },
  ],
};
</script>

<template>
  <ShlzBarChart
    :data="data"
    plot-label="Weekly requests"
    legend-label="Statuses"
    table-label="Show data"
    table-caption="Requests per day"
    category-label="Day"
  />
</template>
```

`BarChartProps` requires [core data](bar-chart.md) (one to eight complete series, stable IDs, nonnegative values and formatted display strings) and five nonblank text labels. Replace the data object rather than mutating it. `visibilityChange` (`@visibility-change`, `onVisibilityChange`) reports visible string IDs after user toggles. The controller owns visibility, roving focus and table disclosure. Changing the key starts fresh. No slots, model or exposed handle. Attributes go to the outer div.

SSR renders an escaped list of all values. Matching hydration keeps that list hidden and mounts the interactive plot and visible-series table in a separate host. Do not separately enhance this subtree. Use matching styles for the embedded contrast and local overflow rules. The parent owns filtering, loading, errors, empty results and formatting.

## ShlzRichTextToolbar

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzRichTextToolbar } from "@shlz/vue";
const bold = ref(false);
</script>

<template>
  <ShlzRichTextToolbar
    label="Formatting"
    sprite-url="/assets/sprite.svg"
    :groups="[
      {
        id: 'style',
        label: 'Style',
        commands: [
          { id: 'bold', label: 'Bold', icon: 'bold-type', pressed: bold },
        ],
      },
    ]"
    @command="
      (id) => {
        if (id === 'bold') bold = !bold;
      }
    "
  />
</template>
```

`RichTextToolbarProps` requires a nonblank `label`, trusted `spriteUrl` and ordered `groups` (`RichTextToolbarGroup`: stable unique string `id`, nonblank `label`, `commands`). Each `RichTextToolbarCommand` needs a globally unique string `id` within the toolbar, nonblank `label` and `icon: IconName`. Omit `pressed` for momentary commands; pass a boolean for toggles. Optional `disabled` on commands or the whole toolbar defaults to false. No slots. Native Tab skips disabled buttons; Enter, Space or click emits `command(id: string)` once. The parent owns updates, editor integration, selection and shortcuts. Keep groups short enough to wrap as units. Use the same groups and sprite URL for SSR and hydration. See the [core contract](composer-rich-text-toolbar.md).

## ShlzComposer

```vue
<script setup>
import { ref } from "vue";
import { ShlzComposer } from "@shlz/vue";
const draft = ref("");
const saved = ref("");
</script>
<template>
  <ShlzComposer id="reply" label="Reply" v-model="draft" help="Plain text">
    <template #status>{{ saved }}</template>
    <template #actions="{ disabled, readonly }">
      <button
        type="button"
        :disabled="disabled || readonly"
        @click="saved = draft"
      >
        Save
      </button>
    </template>
  </ShlzComposer>
</template>
```

`ComposerProps` requires a document-unique whitespace-free nonempty `id` (reserve its `-help` suffix), nonblank `label` and LF string `modelValue`. Optional help describes the native textarea. Boolean flags default false: `readonly` permits focus, `disabled` wins and blocks focus, `invalid` marks the field without locking it. No arbitrary attribute forwarding, exposed handle, default slot or editor replacement. Optional toolbar (before text), attachments (below frame), status and actions (footer) each receive `ComposerState` with all three flags. Own accessible toolbar markup, files, live announcements and lock every mutating action yourself.

Only `update:modelValue` requests untrimmed text. Accept synchronously; parent renders replace the value outside composition. Enter inserts a newline; no submission or reset. During composition pending native text survives rerenders. Composition end publishes once; the next matching input is treated as an echo, indistinguishable from an identical ordinary input until another value arrives. No guarantee for missing composition events or OS-specific IME orderings; Chromium coverage uses synthetic sequences, not a physical IME. Unmount drops pending edits. Use identical props and slots for SSR and hydration. See the [dispatch consumer](../../apps/vue-consumer/dispatch-reply.js) and [core shell](composer-rich-text-toolbar.md).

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

## ShlzPagination

```vue
<ShlzPagination
  label="Search result pages"
  :sprite-url="spriteUrl"
  :current="6"
  :items="[
    { kind: 'page', value: 1, href: '?page=1' },
    { kind: 'ellipsis', key: 'before-current' },
    { kind: 'page', value: 6, href: '?page=6' },
    { kind: 'page', value: 7, href: '?page=7' },
  ]"
  :previous="{ href: '?page=5', label: 'Previous page' }"
  :next="{ href: '?page=7', label: 'Next page' }"
  @navigate="observeNavigation"
/>
```

The application supplies the ordered page-or-ellipsis window, exact current value, URLs, landmark and direction labels, and hosted icon sprite. Numeric and string page values compare without coercion. Each ellipsis needs a stable key; each page and available direction needs a nonempty destination. An unavailable direction uses `{ href: null, unavailableLabel }` and renders as disabled, non-focusable content.

Available destinations remain native links. The `navigate` event reports page, previous or next, its URL, the page value when applicable, and the original `MouseEvent`; the adapter does not cancel navigation. A consumer may deliberately call `payload.event.preventDefault()` for its own router. `PaginationHandle.element` exposes the root navigation element.

The adapter owns only invariant markup, accessibility, decorative `arrow-left-md`/`arrow-right-md` sprite icons, and reactive projection. Page totals, window generation, routing, result loading, page-size controls, compact/large variants and automatic collapse are unsupported and remain application-owned. Whole 40px items wrap when the supplied window exceeds available width. See [Pagination](pagination.md) for the framework-neutral source-backed contract.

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

## ShlzBadge

```vue
<ShlzBadge content="8" />
<ShlzBadge content="128" size="medium" tone="invert" label="128 unread" />
<ShlzBadge kind="dot" tone="neutral" />
```

`ShlzBadge` is a static count-or-dot adapter. Count mode requires nonblank string `content`, accepts `small` (16px, default) or `medium` (23px), and accepts `blue` (default), `invert` or `neutral`. One trimmed Unicode code point uses compact geometry; longer content uses the source minimum width and may expand. Dot mode uses fixed 10px geometry and accepts only `blue` (default) or `neutral`.

A nonblank count `label` replaces its accessible text with a trimmed `aria-label`. Otherwise the visible count participates in its parent composition. Dots are always empty and `aria-hidden`; adjacent application text owns their meaning. The root accepts class, style, id and data attributes, but filters listeners, roles, focus and live-region attributes. Compose it inside a native control when interaction is needed.

The application owns count formatting, localization, caps, business meaning and announcements. The adapter provides no actions, animation, live region, formatter or Status mapping. See [Badge](badge.md).

## ShlzTag

```vue
<ShlzTag>Новый заказ</ShlzTag>
<ShlzTag variant="outlined">По гарантии</ShlzTag>
```

Import `ShlzTag` from `@shlz/vue` and provide concise visible text through the default slot. The optional `variant` is limited to `filled` (the default) and `outlined`. The adapter renders a non-interactive `.shlz-tag` span and preserves only id, class, style and data attributes. It does not support Person Tag, rich or interactive slot content, icons, removal, selection, semantic colors, disabled states, truncation, tooltips, navigation, controllers or action events. See [Tag](tag.md).

## ShlzLink

```vue
<ShlzLink href="#preferences">Настройки доставки</ShlzLink>
<ShlzLink :href="null">История заказов недоступна</ShlzLink>
```

Import `ShlzLink` from `@shlz/vue`. Provide a trusted destination and meaningful, non-interactive default slot content. Native anchor attributes and listeners pass through; the adapter owns the role and availability. Cancel a click in application code if needed. No router integration or URL sanitization is provided. A null or blank `href` renders non-interactive text retaining only id, class, style and data attributes. `LinkHandle.element` follows the current anchor or span. See [Link](link.md).

## ShlzSelect

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzSelect, type SelectOption } from "@shlz/vue";
const status = ref("new");
const options: readonly SelectOption[] = [
  { value: "", label: "Choose status" },
  { value: "new", label: "New" },
  { value: "work", label: "In progress" },
];
</script>

<template>
  <ShlzSelect
    v-model="status"
    label="Status"
    name="status"
    :options="options"
  />
</template>
```

The application owns the string model and readonly options. Values are unique strings; labels are nonblank; exactly one explicit empty-string option owns placeholder display and the fallback while a selected option is temporarily absent. Parent and option changes are silent. A user choice preserves the controller's bubbling native `input` then `change`; `change` requests one `update:modelValue`, and a refusing parent is restored after the Vue flush. Repeated choice remains an explicit request.

The adapter renders the existing Select field structure, creates `SelectController` only in the browser, recreates it around option updates while preserving an open listbox and valid option focus, destroys it on unmount, and exposes `SelectHandle.trigger` plus the hidden form `input`. `name`, `form`, `disabled`, large/medium size, error presentation and root data/class/style attributes are supported. The application owns validation policy, reset, persistence and option loading. Search, multiselect, status rows, async loading and virtualization are unsupported. See [Select](select.md).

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

## ShlzSegment

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzSegment } from "@shlz/vue";
const period = ref<string | null>("month");
const options = [
  { value: "month", label: "30 days" },
  { value: "quarter", label: "90 days" },
] as const;
</script>

<template>
  <ShlzSegment
    v-model="period"
    label="Reporting period"
    name="period"
    :options="options"
    required
  />
</template>
```

Supply a nonblank group `label` and `name`, a readonly non-empty option tuple with unique nonblank string values and visible labels, and a controlled string-or-null model. An unmatched model renders no checked option and emits no corrective update. Sizes are `small` (26px), `medium` (33px, default) and `large` (41px). Optional decorative icons require an `@shlz/icons` name and application-owned sprite URL.

The adapter owns the fieldset, visually hidden legend and adjacent radio/label structure. Same-name native radios retain pointer, Space and Arrow-key behavior, mutual exclusion, required validity and form data. The application owns option data, selected value, persistence, submission and responsive placement. Group `disabled`, per-option `disabled`, `required` and explicit `form` are supported. Native `input` and `change` bubble from the fieldset, and `SegmentHandle.element` exposes that fieldset. Tabs, navigation, commands, multi-selection, equal-width layout and responsive overflow are outside this contract. See [Segment](segment.md).

## ShlzTooltip

Use `defineTooltipProps` from `@shlz/vue` to check numeric literals before passing a configuration to `v-bind` or `h`, for example `defineTooltipProps({ content: "Сохранить изменения", openDelay: 0, offset: 8 })`. It rejects negative literal delays and offsets without changing the object. Direct Vue props and dynamic values are typed as `number`; development validators warn for negative or non-finite numbers.

```vue
<script setup lang="ts">
import { ShlzButton, ShlzTooltip } from "@shlz/vue";
</script>

<template>
  <ShlzTooltip content="Сохранить изменения" placement="bottom-start">
    <ShlzButton>Сохранить</ShlzButton>
  </ShlzTooltip>
</template>
```

`content` is required, nonblank plain text owned by the application. The default slot must resolve to exactly one native element or one Vue component with a single native root that forwards attributes. The adapter preserves that trigger's element type, content, attributes, listeners and native semantics; missing, text-only, fragmented or multiple trigger roots are unsupported and warn in development.

`placement` accepts `top`, `top-start`, `top-end`, `right`, `right-start`, `right-end`, `bottom`, `bottom-start`, `bottom-end`, `left`, `left-start` and `left-end`; the default is `top`. `openDelay`, `closeDelay` and `offset` are finite non-negative numbers defaulting to 400ms, 100ms and 8px. `multiline` defaults to false. The adapter renders a sibling, non-focusable `role="tooltip"` surface with one decorative arrow and delegates focus, hover, pointer-gap, Escape, description linkage, positioning and teardown to `@shlz/behaviors`.

The application owns reactive content and configuration. Existing `aria-describedby` IDs remain consumer-owned; the controller adds its generated ID only while open. Tooltip text cannot contain controls or arbitrary HTML. There is no directive, teleport, controlled-open state, imperative handle, application event, touch-only activation or rich interactive content; use Popover for interactive floating content. Plain HTML/PHP consumers continue to use the framework-neutral Tooltip markup and controller unchanged.

Server rendering uses Vue's stable application-local ID and does not access browser globals. Hydrate with matching props and slot content so Vue retains the trigger and hidden surface nodes; the controller attaches after mount and is destroyed before unmount or incompatible trigger-root replacement.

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

## ShlzEmptyState

```vue
<ShlzEmptyState variant="fluid" :heading-level="3">
  <template #visual><img src="/empty.svg" alt="" /></template>
  <template #title>No results</template>
  <template #description>Change the filters and try again.</template>
  <template #actions><ShlzButton>Reset filters</ShlzButton></template>
</ShlzEmptyState>
```

Import `ShlzEmptyState` from `@shlz/vue`. `variant` is `fluid` (default), `simple`, `customize`, or `basic`; `headingLevel` is 2 through 6 (default 2). The `visual`, `title`, `description`, and `actions` slots are optional, and an omitted or empty slot creates no wrapper. Native div attributes and listeners fall through to the root, while `EmptyStateHandle.element` exposes that root.

Use `simple`, `customize`, and `basic` only with the corresponding short, source-backed compositions. Use `fluid` for application content that must accommodate narrow containers, localization, or long text. The adapter supplies no copy, illustration, action, visibility condition, loading/error/retry state, or announcement; the application owns all of them.

Visual content is decorative by default. A trimmed nonblank `visualLabel` exposes the visual wrapper as one named image; in that mode, keep the slotted SVG or image itself decorative to avoid a duplicate accessible name. Put interactive controls in `actions`, not on the Empty State root. See [Empty State](empty-state.md) for the framework-neutral presentation contract.

## ShlzPlannerSchedule

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzPlannerSchedule, type PlannerScheduleEvent } from "@shlz/vue";
const selected = ref<string | null>(null);
const events: readonly PlannerScheduleEvent[] = [
  {
    id: "north",
    title: "Inspection",
    time: "09:00–10:00",
    status: "Booked",
    day: 0,
    start: 0,
    end: 2,
    lane: 0,
    laneCount: 1,
  },
];
</script>

<template>
  <ShlzPlannerSchedule
    label="Dispatch"
    :days="['Monday']"
    :slots="['09:00', '09:30']"
    :events="events"
    :selected-id="selected"
    @select="selected = $event"
  />
</template>
```

`PlannerScheduleProps` requires a region label, readonly day (1–7) and time slot (1–24) labels, 0–60 events in keyboard order and `selectedId: string | null`. Give each event a stable unique nonempty string ID and display text. Use zero-based integer day and lane indices, shared `laneCount` (1 or 2) for overlaps and a half-open range `0 ≤ start < end ≤ slots.length`. The parent normalizes, sorts and packs events. No slots, disabled flag, date parsing or built-in details.

Each click, Enter or Space requests `select(id: string)` once, including repeats. Accept by updating the prop or leave it unchanged. Only a matching ID gets `aria-current`; filtering or clearing emits nothing. Keep labels, order, coordinates and selection identical for SSR and hydration. Native buttons need no controller or teardown. See [Planner Schedule](planner-schedule.md) and the [dispatcher](../../apps/vue-consumer/planner-schedule.js).

## ShlzFileUpload

```vue
<script setup lang="ts">
import { shallowRef } from "vue";
import {
  ShlzFileUpload,
  type FileUploadEntry,
  type FileUploadSelection,
} from "@shlz/vue";
const files = shallowRef<(FileUploadEntry & { file: File })[]>([]);
let nextId = 0;
function select(request: FileUploadSelection) {
  files.value = [
    ...files.value,
    ...request.files.map((file) => ({
      id: String(++nextId),
      name: file.name,
      file,
    })),
  ];
}
</script>
<template>
  <ShlzFileUpload
    id="documents"
    label="Choose or drop documents"
    sprite-url="/icons.svg"
    :files="files"
    @select="select"
    @remove="(id) => (files = files.filter((row) => row.id !== id))"
  />
</template>
```

`FileUploadProps` requires a stable unique input `id`, nonblank `label`, `spriteUrl` and ordered `files` with stable unique string IDs and full names. Supply `removeLabel(entry)` to localize “Remove {name}”. `disabled` disables the picker, drop and removal. Nonblank `error` describes the invalid input via `${id}-error`; reserve that ID. No slots. See [File Upload](file-upload.md) and the [delivery consumer](../../apps/vue-consumer/file-upload.js).

`select({ source, files })` snapshots native `input` or `drop` into a readonly array of File objects. The multiple picker clears before input callbacks so reselection works; drop never writes the picker. `remove(id)` requests removal only. Reject by leaving the list unchanged. Own validation, announcements, resets, submission and transport in the app; do not rely on native multipart state. SSR needs metadata only, never serialize Files. Hydration reuses the picker and mounts the controller until unmount; do not also enhance this subtree.

## ShlzFileRow

```vue
<script setup lang="ts">
import { ShlzFileRow } from "@shlz/vue";
const spriteUrl = "/assets/shlz-icons.svg";
const remove = (id: string) => {
  // The application owns the command and its effects.
};
</script>

<template>
  <ShlzFileRow
    name="report.pdf"
    href="/files/report.pdf"
    meta="PDF · 2.4 MB"
    :visual="{ kind: 'icon', name: 'file-pdf', spriteUrl }"
    :actions="[
      {
        id: 'remove',
        label: 'Remove report.pdf',
        icon: { name: 'trash', spriteUrl },
      },
    ]"
    @action="remove"
  />
</template>
```

`ShlzFileRow` requires a complete, nonblank `name`. A nonblank `href` makes only the filename a native anchor and passes through `target`, `rel` and `download`; an absent or blank destination renders non-focusable text. The row root remains inert. The optional `meta` is application-formatted text. A visual is either a decorative application image (`{ kind: "image", src }`) or decorative SHLZ icon (`{ kind: "icon", name, spriteUrl }`).

Each ordered action requires a unique nonblank `id`, accessible `label` and icon. It renders as an independent native `type="button"` and emits `action(id, event)` once when enabled. The application owns removal, download, analytics and every other side effect. Individual actions may be disabled; there is no disabled-row, upload, progress, preview, fallback, file-type inference or whole-row activation API.

A nonblank `error` selects the existing 73px error composition and describes the current filename element. Blank errors remove the message and association. The complete filename remains in the document and in `title` while CSS may ellipsize it. `FileRowHandle.element` exposes the current root and `FileRowHandle.primary` the current anchor or span. Matching SSR props preserve the server nodes during hydration. See [File Row](file-row.md) for the framework-neutral source-backed composition.

## ShlzModal

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzModal } from "@shlz/vue";

const open = ref(false);
const result = ref("");
</script>

<template>
  <button type="button" @click="open = true">Review order</button>
  <ShlzModal
    v-model="open"
    title="Review order"
    close-label="Close"
    @close="result = $event"
  >
    Confirm the delivery details.
    <template #footer="{ close }">
      <button type="button" autofocus @click="close()">Cancel</button>
      <button type="button" @click="close('send')">Send</button>
    </template>
  </ShlzModal>
</template>
```

`ModalProps` requires `modelValue: boolean` and a nonblank `title`. A stable `id` is optional (otherwise generated); the heading uses the dialog id plus `-title`. `closeLabel` adds a named close control. `backdropClose` allows a pointer gesture entirely outside the surface; the default is off. Both `ModalSlots` (default body and optional footer) receive `close(value?: string)`. Native `method="dialog"` forms and `data-shlz-modal-close` controls work unchanged.

The parent opens the dialog. A completed user dismissal requests `update:modelValue(false)` once and `close` reports the string return value (empty unless supplied). Parent-driven closure also reports `close`, without a model edit. Rejecting a request reopens after the Vue update; use `@cancel.prevent` to veto native Escape before dismissal instead. Unmount closes silently. The browser manages initial focus, background inertness and keyboard containment. Open from a focused launcher for eligible focus return, and use `autofocus` on a safe action.

Both initial states render closed on the server. After hydration, the existing [Modal](modal.md) controller opens a true model with `showModal()`. `ModalHandle.dialog` is a nullable native reference. Ordinary attributes, styles, classes and listeners reach the dialog; its native visibility, semantics, naming and controller markers are reserved. Do not bind `open`, call native visibility methods, attach declarative triggers or run global enhancement over this subtree. Only the structured composition is supported, with short headings/actions and a scrollable body. No compact status API, concurrent or nested dialogs, teleport or Nuxt integration is implied.

## ShlzDropdownMenu

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ShlzDropdownMenu, type DropdownMenuItem } from "@shlz/vue";

const actions: readonly DropdownMenuItem[] = [
  { id: "archive", label: "В архив" },
  { id: "delete", label: "Удалить", disabled: true },
];
const archived = ref(false);
function run(id: string) {
  if (id === "archive") archived.value = true;
}
</script>

<template>
  <ShlzDropdownMenu
    label="Заказ"
    :items="actions"
    :disabled="archived"
    @command="run"
  >
    <template #item="{ item }">{{ item.label }}</template>
  </ShlzDropdownMenu>
</template>
```

This is a [command menu](dropdown-menu.md), not Select. `DropdownMenuProps` requires `label` and readonly `items`. Every command needs a stable unique string `id` and text `label`. Blank names, blank IDs and duplicate IDs throw `TypeError`. `disabled` on an item excludes it from navigation and activation; `current` is optional `aria-current` metadata, not selection. The trigger is disabled when `disabled` is true or no commands are enabled. The optional `DropdownMenuSlots.item` slot receives `{ item }` for non-interactive content only; `item.label` remains the accessible name. Native attributes/listeners target the wrapper; `DropdownMenuHandle` exposes `trigger` and `menu` elements.

The shared controller owns temporary expansion, not a `v-model`. Enter, Space and ArrowDown open at the first enabled command; ArrowUp opens at the last. Arrows wrap; Home and End reach the boundaries. Escape and activation return focus to the trigger. Tab and outside pointer close without trapping focus. Each enabled activation emits `command` with the string ID once. Keep application work in that listener. Updating the list retains a focused enabled identity or focuses the first enabled replacement. An unavailable menu closes without emitting.

Supply matching SSR and client input. The menu starts closed, enhances after mount and tears down on unmount. Do not initialize a separate controller. The adapter uses the existing 200px surface with a 340px scrollable shell above eight commands. Allow room below the trigger and wrap long labels. Wide/search variants, separators, interactive slot children, nested menus, typeahead and collision placement are not supported.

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

## Status

Import `ShlzStatus` from `@shlz/vue` and provide required application-owned `text`. The optional `paint` is one of `blue` (default), `green`, `bright-green`, `source-blue`, `orange`, `purple`, `cyan`, `pink` or `neutral`. Paint names are presentation families, not business states; the application owns domain vocabulary, localization, mapping, transitions and any surrounding live announcement. `StatusHandle.element` exposes the native span for focus-independent inspection.

The adapter renders one non-interactive `.shlz-status` span and forwards only `id`, `class`, `style` and `data-*` attributes. It does not forward roles, live-region attributes, keyboard focus or event listeners. Long text remains complete and nowrap under the existing 30px pill contract, so narrow owners must supply their own containment strategy. See [Status](status.md) for the framework-neutral contract.

## SSR and evidence

Import and render with `createSSRApp` and `vue/server-renderer`; load CSS in the application browser entry. Use matching server/client props and slot content for hydration. Create a new application per request. This is Vue 3 compatibility evidence, not Nuxt integration or certification.

The [executable matrix](../../tools/playwright-vue/ssr-matrix.spec.js) checks every runtime export of `@shlz/vue` except the non-component helper `defineTooltipProps` against component identities actually rendered by the consumer. Concurrent requests use different Popover models and explicit versus generated IDs; fresh renders must repeat each response. The browser check snapshots every server element and ID before hydration and rejects replacements, ID changes and console diagnostics. Run `npm run test:vue` for the matrix **and** the component interaction and teardown suites in `tools/playwright-vue/`.

| Initial overlay input         | Server markup                                                           | Browser controller evidence                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Modal, Drawer: false or true  | Closed native dialog in both cases                                      | `dialog-scenarios.js` via Modal and Drawer specs: show a true model after mount, close and release on removal |
| Popover: false or true        | Hidden or visible respectively; explicit or Vue-generated associated ID | `popover.spec.js`: position after mount and release handlers on removal                                       |
| Tooltip, DropdownMenu, Select | Closed, hidden surface                                                  | `tooltip.spec.js`, `dropdown-menu.spec.js`, `select.spec.js`: browser interaction and teardown                |

The small consumer in `apps/vue-consumer/` is an executable form/lifecycle example. Run `npm run generate && npm run build:packages && node apps/vue-consumer/server.mjs`, then visit localhost port 4175. This is a local development/test server, not deployment infrastructure.

`npm run test:vue` verifies packed consumption, TypeScript, independent server renders, hydration DOM identity, native events/forms, reactive state, mount/unmount, source paints, sizes and narrow content. Vue occurrences have separate manifests `docs/component-audits/vue-avatar.json`, `docs/component-audits/vue-badge.json`, `docs/component-audits/vue-button.json`, `docs/component-audits/vue-checkbox.json`, `docs/component-audits/vue-dropdown-menu.json`, `docs/component-audits/vue-empty-state.json`, `docs/component-audits/vue-file-row.json`, `docs/component-audits/vue-icon.json`, `docs/component-audits/vue-input.json`, `docs/component-audits/vue-link.json`, `docs/component-audits/vue-pagination.json`, `docs/component-audits/vue-popover.json`, `docs/component-audits/vue-radio.json`, `docs/component-audits/vue-segment.json`, `docs/component-audits/vue-status.json`, `docs/component-audits/vue-switch.json`, `docs/component-audits/vue-tabs.json`, `docs/component-audits/vue-tag.json`, `docs/component-audits/vue-textarea.json` and `docs/component-audits/vue-tooltip.json` so existing Showcase census expectations remain scoped to their own surfaces. Parent component manifests link applicable evidence; no manifest certifies another component.

### Drawer

`ShlzDrawer` is the controlled Vue 3 adapter for the existing right-side native Drawer. It reuses the established dialog lifecycle: `modelValue` owns requested visibility, native dismissal emits `update:modelValue(false)`, `cancel` remains preventable, and `close` reports the native return value. The default and footer slots receive `close(value?)`; the exposed handle contains the native `dialog`. `backdropClose` is opt-in. The component is server-safe and attaches `DrawerController` only after mount.

## Notification

Use `ShlzNotification` and `NotificationProps` from `@shlz/vue` with the existing [Notification styles](notification.md). Supply a meaningful nonblank `title` and the public icon `spriteUrl`. `message` is optional text. `checkmark` displays a decorative icon. `paint` (`default`, `danger`, `light`) does not imply urgency. The text alone has `role="status"` unless `announcement="alert"` is explicitly selected for urgent feedback. No extra live region is needed. Actual announcements depend on assistive technology; initial SSR content may not be announced.

```vue
<ShlzNotification
  v-if="failed"
  title="Не удалось сохранить профиль"
  :sprite-url="spriteUrl"
  paint="danger"
  announcement="alert"
  action-label="Повторить"
  :action-disabled="saving"
  close-label="Закрыть сообщение"
  @action="retrySave"
  @close="dismissAndRestoreFocus"
/>
```

Nonblank `actionLabel` and `closeLabel` enable separate native non-submit buttons. Each emits `action` or `close` with the original click event; `actionDisabled` disables retry. Only `id`, `class`, `style` and `data-*` fall through. The parent owns removal, focus return, placement, lifetime and business actions. No service, queue or timer is installed.

## Controlled Snackbar

`ShlzSnackbar` and `SnackbarProps` use the same local announcement, attribute, `title`, `spriteUrl` and native control conventions as Notification. `open` is required. Only the parent changes visibility: `close` emits the click, then `update:open` requests `false`. `action` does not implicitly dismiss. Restore focus after removing controls.

```vue
<ShlzSnackbar
  v-model:open="sent"
  :sprite-url="spriteUrl"
  title="Письмо отправлено"
  :number="5"
  action-label="Отменить"
  close-label="Закрыть уведомление"
  @action="undoSend"
  @close="restoreFocusAfterUpdate"
/>
```

`number` selects a decorative source contour (0–5, default 5). Zero is visible; no countdown, timeout, queue or service runs. Put meaningful information in the title. The shared Snackbar action uses the inverse token for keyboard focus: the ordinary current-color outline was indistinguishable from the dark pill (1:1). This accessibility decision does not change ordinary Notification.

## Person Tag (V14)

`ShlzPersonTag` / `PersonTagProps` reuse [Person Tag](person-tag.md), not generic Tag variants. Supply a visible `name` and `avatarSrc` (portrait or fallback URL). The adjacent text identifies the person, so both images are decorative. Root attributes: `id`, `class`, `style`, `data-*`.

```vue
<ShlzPersonTag
  v-if="recipient"
  :name="recipient.name"
  :avatar-src="recipient.photo"
  :remove="{ label: `Удалить: ${recipient.name}`, iconSrc: closeUrl }"
  @remove="removeRecipient"
/>
```

Serve `close-remove.svg` as `closeUrl`. Omit `remove` for static display; blank label or icon URL also suppresses the button. `remove.disabled` disables the native command. `remove` emits the original `MouseEvent`; the parent updates membership and restores focus. No lookup, selection, implicit removal or controller.

## ShlzDocumentRow

Use `ShlzDocumentRow` in a `.shlz-document-list` for linked documents. `DocumentRowProps` requires `name`, `href`, a `visual` URL for the decorative file asset and formatted `meta`. Supply `modified` for rich rows or `compact: true` without a timestamp. The full filename is the native link text and `title`. `DocumentRowHandle` exposes `element` and `primary`.

```js
h(ShlzDocumentRow, {
  name: "Report.pdf",
  href: "/reports/1",
  visual: "/file-types/file-pdf-default.svg",
  meta: "Version 2 · 17 KB",
  modified: "15.07.2026, 13:57",
  action: {
    id: "pin",
    label: "Pin Report.pdf",
    icon: { name: "star", spriteUrl: "/sprite.svg" },
  },
  onAction: (id, event) => handleCommand(id, event),
});
```

Unlike File Row, the [Document Row](document-row.md) extension has room for **one** optional `FileRowAction`. Supply a nonblank localized label (blank labels suppress the button). Native disabled commands skip keyboard navigation. Applications own safe URLs, formatting and action effects. No whole-row activation, upload, progress or validation state is provided. The adapter opts into `shlz-document-row--accessible` for supporting text and action contrast without changing the existing default presentation.

### V31 — форма заявки

`apps/vue-consumer/request-form.js` объединяет ShlzInput, ShlzSelect и четыре ShlzButton в нативной форме. Состояние изолировано в `setup`. При скрытии получателя сохраняется черновик выбора, но поле отсутствует в `FormData`. Обновление списка выбирает первый доступный отдел. Submit показывает локальный снимок без сетевого запроса; reset восстанавливает исходный список, видимость и значения, удаляет снимок. Это пример потребителя, не новый компонент или API форм.

### V32 — подтверждение доставки

`apps/vue-consumer/delivery-review.js` открывает ShlzModal из ShlzDrawer и показывает условия в ShlzPopover внутри подтверждения. Escape закрывает только верхний слой и возвращает фокус к его кнопке. «Принять» сохраняет локальный выбор, удаляет подтверждение вместе с открытой панелью и возвращает фокус в Drawer. Повторный выбор создаёт новое подтверждение с закрытой панелью. Это пример композиции существующих адаптеров, без нового менеджера оверлеев или API.

## ShlzCommentFeed

`CommentFeedProps` requires a nonblank string `label` for the native ordered list. Supply only keyed items in the default slot. Render loading, error, empty, feedback and composer UI beside the list, not as comments.

## ShlzCommentItem

`CommentItemProps` requires visible `author` and `time` strings. Supply `datetime` as an exact valid calendar date `YYYY-MM-DD` (years 0001–9999) for native `<time>` semantics. Missing, invalid and unsupported values (including full timestamps) keep the visible `time` label in a `<span>`. No timezone conversion or inferred date. `emphasis` highlights the row (default false). Attributes fall through to the list or item. Place body content including mentions in the default slot. Optional slots: decorative `avatar` (32px, no controls), `attachments` (compact file cards), `summary` and `actions` (native buttons after the article). No emits, data model, timers or imperative handles. Own keys, order, permissions, focus, sanitization and all mutations. Use matching SSR inputs and stable keys. See [Comment Feed](comment-feed.md) and the [ticket consumer](../../apps/vue-consumer/comment-feed.js).

```vue
<script setup lang="ts">
import { ShlzCommentFeed, ShlzCommentItem } from "@shlz/vue";
const emit = defineEmits<{ reply: [id: string] }>();
const notes = [{ id: "a", author: "Ana", time: "Today", text: "Checked" }];
</script>
<template>
  <ShlzCommentFeed label="Ticket comments">
    <ShlzCommentItem
      v-for="note in notes"
      :key="note.id"
      :author="note.author"
      :time="note.time"
    >
      {{ note.text }}
      <template #actions
        ><button type="button" @click="emit('reply', note.id)">
          Reply
        </button></template
      >
    </ShlzCommentItem>
  </ShlzCommentFeed>
</template>
```

## ShlzMessageThread

`MessageThreadProps` requires a nonblank `label` for the native ordered list. Supply only keyed items in the default slot. Render loading and empty feedback outside the list. The consumer controls ordering, safe content, attachment lifecycle, native actions and announcements. No emits, model, timers, transport or imperative handles. Supply identical inputs and keys on the server and client. Attributes fall through to the list or item.

## ShlzMessageItem

`MessageItemProps` requires `direction` (`incoming` or `outgoing`), visible `author` and `time` strings. Set `grouped` (default false) on both adjacent items to tighten spacing. The default slot supplies body content. Optional slots: decorative `avatar` (incoming only, no controls), `attachments` and `meta`. Empty, whitespace-only and comment-only optional slots omit their wrappers. Keep slot content responsive; use native controls for actions. See [Message Thread](message-thread.md) and [dispatch correspondence](../../apps/vue-consumer/message-thread.js).

Optional `datetime` accepts valid `YYYY-MM-DD` dates (0001–9999) or those dates with `THH:mm` or `THH:mm:ss` and a mandatory `Z` or `±HH:mm` zone (hours 00–23, minutes and seconds 00–59). Missing, impossible and unsupported values render the unchanged label in a span instead of a time element. No timezone conversion.

```vue
<script setup>
import { ShlzMessageThread, ShlzMessageItem } from "@shlz/vue";
</script>

<template>
  <ShlzMessageThread label="Dispatch">
    <ShlzMessageItem
      key="route"
      direction="incoming"
      author="Ana"
      time="09:15"
      datetime="2026-08-30T09:15:00+03:00"
    >
      Check the route.
      <template #attachments>Route.pdf</template>
      <template #meta>Delivered</template>
    </ShlzMessageItem>
  </ShlzMessageThread>
</template>
```

## ShlzHistoryTimeline

`HistoryTimelineProps` requires a nonblank `label` for the native ordered list. Supply only keyed periods and entries in the default slot. The application owns order, formatted labels, safe content, permissions, native actions and state. Render empty and loading feedback outside the list. No emits, model, timers, sorting or imperative handles. Native attributes fall through to each root. Keep keys, IDs and inputs identical for SSR and hydration.

## ShlzHistoryPeriod

`HistoryPeriodProps` requires a visible `label` and a unique stable `periodId` for the label inside the period list item. Pass that same `periodId` to every following entry until the next period. Omit it for ungrouped entries.

## ShlzHistoryEntry

`HistoryEntryProps` requires `kind` (`created`, `status`, `comment`, `field`, `tags`, `people` or `attachment`) and a visible `time`. Optional `actor` and `action` form the header. Optional `datetime` accepts valid Gregorian dates (0001–9999) in `YYYY-MM-DD` form, optionally with `THH:mm` or `THH:mm:ss` and mandatory `Z` or `±HH:mm` for timestamps (hours 00–23, minutes and seconds 00–59). Missing or unsupported values render the unchanged label in a span, not a time element.

Use the default slot for a description, `values` for before/after content, `quote` for a comment, `tags`, `people`, `attachment` for their respective payloads and `actions` for native controls. Empty, whitespace-only and comment-only payloads omit their wrappers. Supply responsive content and application styles for variable-height quotes and chip contrast as in [dispatch history](../../apps/vue-consumer/history-timeline.js) and its [stylesheet](../../apps/vue-consumer/history-timeline.css). See [History Timeline](history-timeline.md).

```vue
<script setup>
import { ref } from "vue";
import {
  ShlzHistoryTimeline,
  ShlzHistoryPeriod,
  ShlzHistoryEntry,
} from "@shlz/vue";
const expanded = ref(false);
</script>

<template>
  <ShlzHistoryTimeline label="Dispatch">
    <ShlzHistoryPeriod key="today" period-id="dispatch-today" label="Today" />
    <ShlzHistoryEntry
      key="crew"
      period-id="dispatch-today"
      kind="people"
      actor="Ana"
      action="assigned crew"
      time="09:15"
      datetime="2026-08-30T09:15Z"
    >
      <template #people>{{ expanded ? "Sam, Lee" : "Sam" }}</template>
      <template #actions
        ><button
          type="button"
          :aria-expanded="expanded"
          @click="expanded = !expanded"
        >
          Crew details
        </button></template
      >
    </ShlzHistoryEntry>
  </ShlzHistoryTimeline>
</template>
```
