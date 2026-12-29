import assert from "node:assert/strict";
import { realpath } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

// The same oracle accepts either the candidate checkout or a known-bad module.
const root = fileURLToPath(new globalThis.URL("../", import.meta.url));
const target = path.resolve(root, process.argv[2] ?? ".");
const relativeTarget = path.relative(root, target);
if (relativeTarget.startsWith("..") || path.isAbsolute(relativeTarget))
  throw new Error("Oracle target must stay within this checkout");
const modulePath =
  target === path.resolve(root)
    ? path.join(root, "packages/vue/dist/index.js")
    : target;
const resolvedModule = await realpath(modulePath);
const relativeModule = path.relative(root, resolvedModule);
if (relativeModule.startsWith("..") || path.isAbsolute(relativeModule))
  throw new Error("Oracle target symlink escapes this checkout");
const {
  ShlzAvatar,
  ShlzBadge,
  ShlzButton,
  ShlzCheckbox,
  ShlzEmptyState,
  ShlzFileRow,
  ShlzIcon,
  ShlzInput,
  ShlzSelect,
  ShlzPagination,
  ShlzTextarea,
  ShlzLink,
  ShlzTag,
  ShlzRadio,
  ShlzModal,
  ShlzDropdownMenu,
  ShlzPopover,
  ShlzSegment,
  ShlzStatus,
  ShlzSwitch,
  ShlzDatePicker,
  ShlzCalendarGrid,
  ShlzTable,
  ShlzTabs,
  ShlzTooltip,
} = await import(pathToFileURL(resolvedModule));
const tableCases = ["native"];
const checkTable = async (member) => {
  assert.ok(ShlzTable && tableCases.includes(member));
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(
          ShlzTable,
          {
            caption: "Requests & changes",
            class: "consumer-table",
            id: "requests",
            role: "grid",
            innerHTML: "unsafe",
          },
          {
            head: () =>
              h("tr", { key: "head" }, [h("th", { scope: "col" }, "Request")]),
            default: () => h("tr", { key: "request-1" }, [h("td", "One")]),
          },
        ),
    }),
  );
  assert.match(
    html,
    /^<div class="shlz-table-wrap" tabindex="0" role="region" aria-label="Requests &amp; changes">/,
  );
  assert.match(
    html,
    /<table class="shlz-table consumer-table" id="requests"><caption>Requests &amp; changes<\/caption><thead class="shlz-table__head"><tr><th scope="col">Request<\/th><\/tr><\/thead><tbody><tr><td>One<\/td><\/tr><\/tbody><\/table>/,
  );
  assert.doesNotMatch(html, /role="grid"|unsafe/);
};
const badgeCases = {
  count: ["small", "medium"].flatMap((size) =>
    ["blue", "invert", "neutral"].flatMap((tone) =>
      ["compact", "regular"].map((shape) => `${size}:${tone}:${shape}`),
    ),
  ),
  dot: ["blue", "neutral"],
};
const checkBadge = async (mode, member) => {
  assert.ok(ShlzBadge && badgeCases[mode]?.includes(member));
  const props =
    mode === "dot"
      ? { kind: "dot", tone: member }
      : (() => {
          const [size, tone, shape] = member.split(":");
          return {
            content: shape === "compact" ? "8" : "128",
            size,
            tone,
            label: shape === "regular" ? "128 unread" : undefined,
          };
        })();
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(ShlzBadge, {
          ...props,
          role: "status",
          tabindex: 0,
          "aria-live": "polite",
          onClick: () => {},
        }),
    }),
  );
  assert.match(html, /^<span\b/);
  assert.doesNotMatch(html, /role=|tabindex=|aria-live/);
  if (mode === "dot") {
    assert.match(html, /shlz-badge-dot/);
    assert.equal(
      html.includes("shlz-badge-dot--neutral"),
      member === "neutral",
    );
    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /><\/span>$/);
  } else {
    const [size, tone, shape] = member.split(":");
    assert.match(html, /shlz-badge/);
    assert.equal(html.includes("shlz-badge--lg"), size === "medium");
    assert.equal(html.includes("shlz-badge--invert"), tone === "invert");
    assert.equal(html.includes("shlz-badge--neutral"), tone === "neutral");
    assert.equal(html.includes("shlz-badge--single"), shape === "compact");
    assert.equal(html.includes('aria-label="128 unread"'), shape === "regular");
    assert.match(html, shape === "compact" ? />8<\/span>$/ : />128<\/span>$/);
  }
};
const emptyStateCases = {
  variant: ["fluid", "simple", "customize", "basic"],
  headingLevel: ["2", "3", "4", "5", "6"],
  visualMode: ["decorative", "named"],
  regionPresence: ["absent", "present"],
};
const checkEmptyState = async (key, value) => {
  assert.ok(ShlzEmptyState && emptyStateCases[key]?.includes(value));
  const props = {};
  const slots = {};
  if (key === "variant") props.variant = value;
  if (key === "headingLevel") {
    props.headingLevel = Number(value);
    slots.title = () => "No results";
  }
  if (key === "visualMode") {
    slots.visual = () => h("svg", { "aria-hidden": "true" });
    if (value === "named") props.visualLabel = "  Empty archive  ";
  }
  if (key === "regionPresence" && value === "present") {
    slots.visual = () => h("svg", { "aria-hidden": "true" });
    slots.title = () => "No results";
    slots.description = () => "Change filters";
    slots.actions = () => h("button", { type: "button" }, "Reset");
  }
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(
          ShlzEmptyState,
          { ...props, id: "empty", "data-native": "forwarded" },
          slots,
        ),
    }),
  );
  assert.match(html, /^<div\b/);
  assert.match(html, /shlz-empty-state/);
  assert.match(html, /data-native="forwarded"/);
  if (key === "variant")
    assert.equal(
      html.includes(`shlz-empty-state--${value}`),
      value !== "fluid",
    );
  if (key === "headingLevel")
    assert.match(
      html,
      new RegExp(
        `<h${value}[^>]*shlz-empty-state__title[^>]*>No results</h${value}>`,
      ),
    );
  if (key === "visualMode") {
    const wrapper = html.match(
      /<span\b[^>]*class="shlz-empty-state__visual"[^>]*>/,
    )?.[0];
    assert.ok(wrapper);
    assert.equal(wrapper.includes('role="img"'), value === "named");
    assert.equal(
      wrapper.includes('aria-label="Empty archive"'),
      value === "named",
    );
    assert.equal(
      wrapper.includes('aria-hidden="true"'),
      value === "decorative",
    );
  }
  const present = key === "regionPresence" && value === "present";
  if (key === "regionPresence") {
    for (const region of ["visual", "title", "description", "actions"])
      assert.equal(html.includes(`shlz-empty-state__${region}`), present);
  }
};
assert.ok(ShlzFileRow, "ShlzFileRow public export is absent");
const fieldCases = {
  type: ["text", "email", "password", "search", "tel", "url"],
  size: ["large", "medium"],
  error: ["absent", "present"],
  disabled: ["false", "true"],
  readonly: ["false", "true"],
};
const checkField = async (key, value) => {
  assert.ok(ShlzInput && fieldCases[key]?.includes(value));
  const props = { label: "Draft", modelValue: "Example" };
  if (key === "error") props.error = value === "present" ? "Required" : "  ";
  else if (key === "disabled" || key === "readonly")
    props[key] = value === "true";
  else props[key] = value;
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzInput, props) }),
  );
  assert.match(html, /^<label\b/);
  assert.match(html, /<input\b[^>]*value="Example"/);
  assert.ok(html.includes(`type="${props.type ?? "text"}"`));
  assert.equal(html.includes("shlz-field--medium"), props.size === "medium");
  assert.equal(html.includes('aria-invalid="true"'), value === "present");
  assert.equal(html.includes("aria-describedby="), value === "present");
  assert.equal(/\sdisabled(?:[\s=>])/.test(html), !!props.disabled);
  assert.equal(/\sreadonly(?:[\s=>])/.test(html), !!props.readonly);
};
const selectCases = {
  size: ["large", "medium"],
  selection: ["empty", "selected", "missing"],
  disabled: ["false", "true"],
  error: ["absent", "present"],
};
const checkSelect = async (key, value) => {
  assert.ok(ShlzSelect && selectCases[key]?.includes(value));
  const props = {
    label: "Status",
    modelValue:
      key === "selection" && value === "selected"
        ? "work"
        : key === "selection" && value === "missing"
          ? "gone"
          : "",
    options: [
      { value: "", label: "Choose" },
      { value: "work", label: "In progress" },
    ],
    name: "status",
    "data-probe": "allowed",
    class: "consumer-select",
    style: { maxWidth: "360px" },
    id: "blocked-select-id",
    role: "application",
    tabindex: 0,
    "aria-label": "Blocked override",
    onClick: () => {},
  };
  if (key === "size") props.size = value;
  if (key === "disabled") props.disabled = value === "true";
  if (key === "error" && value === "present") props.error = "Required";
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzSelect, props) }),
  );
  assert.match(html, /^<div\b[^>]*data-shlz-select/);
  assert.match(html, /role="combobox"/);
  assert.match(html, /role="listbox"/);
  assert.match(html, /type="hidden"[^>]*name="status"/);
  assert.match(html, /data-probe="allowed"/);
  assert.match(html, /class="[^"]*consumer-select/);
  assert.match(html, /style="[^"]*max-width:360px/);
  assert.ok(!html.includes("blocked-select-id"));
  assert.ok(!html.includes('role="application"'));
  assert.ok(!html.includes('tabindex="0"'));
  assert.ok(!html.includes("Blocked override"));
  assert.equal(html.includes("shlz-field--medium"), value === "medium");
  assert.equal(
    /\sdisabled(?:[\s=>])/.test(html),
    key === "disabled" && value === "true",
  );
  assert.equal(
    html.includes('aria-invalid="true"'),
    key === "error" && value === "present",
  );
  const displayed =
    key === "selection" && value === "selected" ? "In progress" : "Choose";
  assert.ok(html.includes(displayed));
  if (key === "size" && value === "large") {
    for (const options of [
      [{ value: "work", label: "In progress" }],
      [
        { value: "", label: "Choose" },
        { value: "", label: "Again" },
      ],
    ])
      await assert.rejects(
        renderToString(
          createSSRApp({
            render: () =>
              h(ShlzSelect, { label: "Status", modelValue: "gone", options }),
          }),
        ),
        /exactly one explicit empty option/,
      );
  }
};
const textareaCases = {
  error: ["absent", "present"],
  disabled: ["false", "true"],
  readonly: ["false", "true"],
  maxlength: ["absent", "present"],
};
const checkTextarea = async (key, value) => {
  assert.ok(ShlzTextarea && textareaCases[key]?.includes(value));
  const props = { label: "Comment", modelValue: "First\nSecond" };
  if (key === "error") props.error = value === "present" ? "Required" : "  ";
  else if (key === "disabled" || key === "readonly")
    props[key] = value === "true";
  else if (key === "maxlength" && value === "present") props.maxlength = 500;
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzTextarea, props) }),
  );
  assert.match(html, /^<label\b[^>]*shlz-field--textarea/);
  assert.match(html, /<textarea\b[^>]*>First\nSecond<\/textarea>/);
  const errorPresent = key === "error" && value === "present";
  assert.equal(html.includes('aria-invalid="true"'), errorPresent);
  assert.equal(html.includes("aria-describedby="), errorPresent);
  assert.equal(/\sdisabled(?:[\s=>])/.test(html), !!props.disabled);
  assert.equal(/\sreadonly(?:[\s=>])/.test(html), !!props.readonly);
  assert.equal(html.includes('maxlength="500"'), props.maxlength === 500);
};
const tabsCases = {
  variant: ["underline", "pill", "boxed"],
  selection: ["first", "second"],
  disabled: ["false", "true"],
  identity: ["ascii", "punctuation", "cyrillic"],
  invalid: [
    "empty",
    "blank-id",
    "duplicate-id",
    "blank-label",
    "all-disabled",
    "missing-selection",
  ],
};
const checkTabs = async (key, value) => {
  assert.ok(ShlzTabs && tabsCases[key]?.includes(value));
  if (key === "invalid") {
    const invalid = {
      empty: { items: [], modelValue: "none", message: "at least one item" },
      "blank-id": {
        items: [{ id: "", label: "Blank id" }],
        modelValue: "",
        message: "nonblank id",
      },
      "duplicate-id": {
        items: [
          { id: "same", label: "One" },
          { id: "same", label: "Two" },
        ],
        modelValue: "same",
        message: "duplicated",
      },
      "blank-label": {
        items: [{ id: "blank", label: " " }],
        modelValue: "blank",
        message: "nonblank label",
      },
      "all-disabled": {
        items: [{ id: "off", label: "Off", disabled: true }],
        modelValue: "off",
        message: "enabled item",
      },
      "missing-selection": {
        items: [{ id: "one", label: "One" }],
        modelValue: "missing",
        message: "modelValue",
      },
    }[value];
    await assert.rejects(
      renderToString(
        createSSRApp({
          render: () =>
            h(ShlzTabs, {
              items: invalid.items,
              modelValue: invalid.modelValue,
              ariaLabel: "Invalid probe",
            }),
        }),
      ),
      (error) =>
        error instanceof TypeError && error.message.includes(invalid.message),
    );
    return;
  }
  const identities = {
    ascii: "first",
    punctuation: "punctuation:/%",
    cyrillic: "кириллица",
  };
  const firstId = key === "identity" ? identities[value] : "first";
  const secondDisabled = key === "disabled" && value === "true";
  const items = [
    { id: firstId, label: "First & primary" },
    { id: "second", label: "Second", disabled: secondDisabled },
  ];
  const modelValue =
    key === "selection" && value === "second" ? "second" : firstId;
  const variant = key === "variant" ? value : "underline";
  const renderTabs = () =>
    renderToString(
      createSSRApp({
        render: () =>
          h(
            ShlzTabs,
            { items, modelValue, ariaLabel: "Order sections", variant },
            {
              tab: ({ item }) => h("strong", item.label),
              default: ({ item }) => h("p", `Panel ${item.label}`),
            },
          ),
      }),
    );
  const html = await renderTabs();
  assert.equal(html, await renderTabs());
  assert.match(html, /^<div\b[^>]*shlz-tabs/);
  assert.match(html, /role="tablist"/);
  assert.equal((html.match(/role="tab"/g) ?? []).length, 2);
  assert.equal((html.match(/role="tabpanel"/g) ?? []).length, 2);
  assert.equal((html.match(/aria-selected="true"/g) ?? []).length, 1);
  assert.equal(html.includes(`shlz-tabs--${variant}`), variant !== "underline");
  assert.equal(/\sdisabled(?:[\s=>])/.test(html), secondDisabled);
  assert.doesNotMatch(html, /TabsController|data-shlz-tabs/);
};
const paginationCases = {
  window: ["first", "middle", "last"],
  direction: ["available", "unavailable"],
  value: ["number", "string"],
  item: ["page", "ellipsis"],
};
const checkPagination = async (key, value) => {
  assert.ok(ShlzPagination && paginationCases[key]?.includes(value));
  const stringValue = key === "value" && value === "string";
  const windowPages = { first: 1, middle: 2, last: 3 };
  let current = key === "window" ? windowPages[value] : 1;
  if (stringValue) current = "2";
  const items =
    key === "item" && value === "ellipsis"
      ? [
          { kind: "page", value: current, href: "/results?page=current" },
          { kind: "ellipsis", key: "tail" },
        ]
      : [1, 2, 3].map((page) => ({
          kind: "page",
          value: stringValue ? String(page) : page,
          href: `/results?page=${page}`,
        }));
  const unavailable = { href: null, unavailableLabel: "Unavailable" };
  const available = { href: "/results?page=2", label: "Next page" };
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(ShlzPagination, {
          label: "Result pages",
          spriteUrl: "/icons.svg",
          current,
          items,
          previous: unavailable,
          next:
            key === "direction" && value === "unavailable"
              ? unavailable
              : available,
        }),
    }),
  );
  assert.match(html, /^<nav\b[^>]*shlz-pagination/);
  assert.match(html, /aria-label="Result pages"/);
  assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1);
  assert.equal(
    (html.match(/aria-disabled="true"/g) ?? []).length,
    key === "direction" && value === "unavailable" ? 2 : 1,
  );
  assert.equal(
    html.includes("shlz-pagination__item--ellipsis"),
    key === "item" && value === "ellipsis",
  );
  assert.match(html, /icons\.svg#shlz-icon-arrow-(left|right)-md/);
};
const avatarCases = ["text", "image", "icon"].flatMap((kind) =>
  [24, 32, 40, 64].map((size) => `${kind}-${size}`),
);
const checkAvatar = async (member) => {
  assert.ok(ShlzAvatar && avatarCases.includes(member));
  const [kind, size] = member.split("-");
  const content =
    kind === "text" ? { kind, text: "AB" } : { kind, src: "/avatar.svg" };
  const markup = await renderToString(
    createSSRApp({
      render: () =>
        h(ShlzAvatar, { content, size: Number(size), label: "Anna" }),
    }),
  );
  assert.ok(markup.includes(`shlz-avatar--${size}`));
  assert.ok(
    markup.includes(kind === "text" ? ">AB</span>" : `shlz-avatar__${kind}`),
  );
  assert.ok(
    markup.includes(kind === "image" ? 'alt="Anna"' : 'aria-label="Anna"'),
  );
};
const tagCases = {
  variant: ["filled", "outlined"],
  runtime: ["safe-attrs", "hostile-attrs"],
};
const checkTag = async (key, value) => {
  assert.ok(ShlzTag && tagCases[key]?.includes(value));
  const outlined = key === "variant" && value === "outlined";
  const hostile = key === "runtime" && value === "hostile-attrs";
  const props = {
    variant: outlined ? "outlined" : "filled",
    id: "oracle-tag",
    class: "consumer",
    style: "vertical-align:middle",
    "data-probe": "safe",
    ...(hostile
      ? {
          role: "button",
          tabindex: 0,
          onClick: () => {
            throw new Error("hostile listener must be filtered");
          },
          onKeydown: () => {
            throw new Error("hostile listener must be filtered");
          },
        }
      : {}),
  };
  const label = outlined ? "По гарантии" : "Новый заказ";
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzTag, props, () => label) }),
  );
  assert.match(html, /^<span\b/);
  assert.equal((html.match(new RegExp(label, "g")) ?? []).length, 1);
  assert.ok(html.includes('id="oracle-tag"'));
  assert.ok(html.includes('data-probe="safe"'));
  assert.ok(html.includes("consumer"));
  assert.equal(html.includes("shlz-tag--outlined"), outlined);
  assert.doesNotMatch(
    html,
    /role=|tabindex=|onclick|onClick|onkeydown|onKeydown/,
  );
};
const linkModes = { anchor: "#draft", unavailable: null, blank: "   " };
const checkLink = async (mode) => {
  assert.ok(ShlzLink && Object.hasOwn(linkModes, mode));
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(
          ShlzLink,
          { href: linkModes[mode], tabindex: 0, target: "_self" },
          () => "Draft",
        ),
    }),
  );
  assert.match(html, /shlz-link/);
  assert.match(html, />Draft</);
  if (mode === "anchor") {
    assert.match(html, /^<a /);
    assert.match(html, /href="#draft"/);
  } else {
    assert.match(html, /^<span /);
    assert.match(html, /shlz-link--disabled/);
    assert.doesNotMatch(html, /href=|target=|tabindex=/);
  }
};
const checkModal = async (axis, member) => {
  assert.ok(ShlzModal, "Missing ShlzModal export");
  assert.ok(["modelValue", "backdropClose", "closeLabel"].includes(axis));
  assert.ok(["true", "false"].includes(member));
  const enabled = member === "true";
  const props = {
    title: "Review & confirm",
    modelValue: axis === "modelValue" && enabled,
    backdropClose: axis === "backdropClose" && enabled,
    closeLabel: axis === "closeLabel" && enabled ? "Dismiss" : undefined,
    class: "consumer",
    id: "review",
    open: true,
    role: "none",
    "aria-labelledby": "other",
    "data-shlz-modal-backdrop-close": "",
  };
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(ShlzModal, props, {
          default: ({ close }) => typeof close,
          footer: () => "Actions",
        }),
    }),
  );
  assert.match(html, /^<dialog /);
  assert.doesNotMatch(html, / (?:open|role)(?:=| |>)|other/);
  assert.match(html, /aria-labelledby="review-title"/);
  assert.match(html, /id="review-title"[^>]*>Review &amp; confirm/);
  assert.match(html, /shlz-modal__surface/);
  assert.match(html, /shlz-modal__body">function/);
  assert.match(html, /shlz-modal__footer">Actions/);
  assert.match(html, /consumer/);
  assert.equal(
    html.includes("data-shlz-modal-backdrop-close"),
    props.backdropClose,
  );
  assert.equal(
    html.includes('aria-label="Dismiss"'),
    Boolean(props.closeLabel),
  );
};
const checkDropdownMenu = async (layout) => {
  assert.ok(ShlzDropdownMenu, "missing ShlzDropdownMenu");
  assert.ok(["default", "scrollable"].includes(layout));
  const items = Array.from(
    { length: layout === "default" ? 8 : 9 },
    (_, i) => ({
      id: `action-${i}`,
      label: `Action ${i}`,
      disabled: i === 0,
      current: i === 1,
    }),
  );
  const render = (commands, label = "Actions") => {
    const app = createSSRApp({
      render: () => h(ShlzDropdownMenu, { items: commands, label }),
    });
    app.config.warnHandler = () => {};
    return renderToString(app);
  };
  const html = await render(items);
  const menuId = html.match(/aria-controls="([^"]+)"/)?.[1];
  assert.ok(menuId && html.includes(`id="${menuId}"`));
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /role="menu"[^>]* hidden/);
  assert.equal(html.match(/role="menuitem"/g)?.length, items.length);
  assert.equal(html.match(/tabindex="-1"/g)?.length, items.length);
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /aria-current="true"/);
  assert.equal(
    html.includes("shlz-dropdown__menu--scrollable"),
    layout === "scrollable",
  );
  assert.match(await render([]), /<button[^>]* disabled/);
  for (const invalid of [
    [items[0], items[0]],
    [{ id: " ", label: "One" }],
    [{ id: "one", label: " " }],
  ])
    await assert.rejects(render(invalid), TypeError);
  await assert.rejects(render(items, " "), TypeError);
};

const popoverPlacements = new Set([
  "top",
  "top-start",
  "top-end",
  "right",
  "right-start",
  "right-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
]);
const checkPopover = async (placement) => {
  assert.ok(ShlzPopover && popoverPlacements.has(placement));
  const panelId = `oracle-popover-${placement}`;
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(
          ShlzPopover,
          {
            modelValue: true,
            panelId,
            placement,
            offset: 8,
            role: "region",
            "aria-label": `${placement} actions`,
          },
          {
            trigger: ({ expanded }) => `Expanded: ${expanded}`,
            default: ({ close }) =>
              h("button", { type: "button", onClick: close }, "Close"),
          },
        ),
    }),
  );
  assert.match(html, /^<!--\[--><button\b/);
  assert.match(html, new RegExp(`aria-controls="${panelId}"`));
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, new RegExp(`id="${panelId}"`));
  assert.match(html, new RegExp(`data-shlz-popover-placement="${placement}"`));
  assert.match(html, /data-shlz-popover-offset="8"/);
  assert.match(html, /data-shlz-popover(?:=""|(?=[\s>]))/);
  assert.match(html, /shlz-popover__arrow/);
  assert.doesNotMatch(html, /\shidden(?:[\s=>])/);
};
const switchCases = {
  size: ["medium", "small"],
  modelValue: ["true", "false"],
  disabled: ["true", "false"],
};
const checkSwitch = async (key, value) => {
  assert.ok(ShlzSwitch && switchCases[key]?.includes(value));
  const props = {
    label: "Alerts",
    modelValue: false,
    [key]: key === "size" ? value : value === "true",
  };
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzSwitch, props) }),
  );
  assert.match(html, /<input\b[^>]*type="checkbox"/);
  assert.match(html, /role="switch"/);
  assert.equal(html.includes("shlz-switch__input--sm"), props.size === "small");
  assert.equal(/\schecked(?:[\s=>])/.test(html), props.modelValue);
  assert.equal(/\sdisabled(?:[\s=>])/.test(html), !!props.disabled);
};
const radioCases = {
  selection: ["matched", "other", "empty"],
  disabled: ["true", "false"],
};
const tooltipPlacements = new Set([
  "top",
  "top-start",
  "top-end",
  "right",
  "right-start",
  "right-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
]);
const checkTooltip = async (placement) => {
  assert.ok(ShlzTooltip && tooltipPlacements.has(placement));
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(
          ShlzTooltip,
          { content: "Save", placement },
          { default: () => h("button", { type: "button" }, "Trigger") },
        ),
    }),
  );
  assert.match(html, /^<!--[[]--><button\b/);
  assert.match(html, new RegExp(`data-shlz-tooltip-placement="${placement}"`));
  assert.match(html, /<span[^>]*role="tooltip"[^>]*hidden/);
  assert.match(html, /shlz-tooltip__arrow/);
};
const checkRadio = async (key, value) => {
  assert.ok(ShlzRadio && radioCases[key]?.includes(value));
  const selection = { matched: "mail", other: "pickup", empty: null };
  const props = {
    label: "Mail",
    name: "delivery",
    value: "mail",
    modelValue: key === "selection" ? selection[value] : "mail",
    disabled: value === "true",
  };
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzRadio, props) }),
  );
  assert.match(html, /<input\b[^>]*type="radio"/);
  assert.match(html, /name="delivery"/);
  assert.match(html, /value="mail"/);
  assert.equal(/\schecked(?:[\s=>])/.test(html), props.modelValue === "mail");
  assert.equal(/\sdisabled(?:[\s=>])/.test(html), props.disabled);
};
const segmentCases = {
  size: ["small", "medium", "large"],
  selection: ["matched", "unknown", "empty"],
  disabled: ["false", "true"],
  optionDisabled: ["false", "true"],
  required: ["false", "true"],
  icon: ["absent", "present"],
};
const checkSegment = async (key, value) => {
  assert.ok(ShlzSegment && segmentCases[key]?.includes(value));
  const selection = { matched: "month", unknown: "missing", empty: null };
  const withIcon = key === "icon" && value === "present";
  const props = {
    label: "Reporting period",
    name: "period",
    options: [
      {
        value: "month",
        label: "30 days",
        ...(withIcon
          ? {
              icon: {
                name: "calendar-interface",
                spriteUrl: "/sprite.svg",
              },
            }
          : {}),
      },
      {
        value: "quarter",
        label: "90 days",
        disabled: key === "optionDisabled" && value === "true",
      },
    ],
    modelValue: key === "selection" ? selection[value] : "month",
    size: key === "size" ? value : "medium",
    disabled: key === "disabled" && value === "true",
    required: key === "required" && value === "true",
    form: "report-form",
  };
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzSegment, props) }),
  );
  assert.match(html, /^<fieldset\b[^>]*shlz-segment/);
  assert.match(
    html,
    /<legend\b[^>]*shlz-visually-hidden[^>]*>Reporting period/,
  );
  assert.equal((html.match(/type="radio"/g) ?? []).length, 2);
  assert.equal((html.match(/name="period"/g) ?? []).length, 2);
  assert.equal((html.match(/form="report-form"/g) ?? []).length, 3);
  assert.equal(
    (html.match(/\schecked(?:[\s=>])/g) ?? []).length,
    props.modelValue === "month" ? 1 : 0,
  );
  assert.equal(html.includes("shlz-segment--sm"), props.size === "small");
  assert.equal(html.includes("shlz-segment--lg"), props.size === "large");
  assert.equal(
    /^<fieldset\b[^>]*\sdisabled(?:[\s=>])/.test(html),
    props.disabled,
  );
  assert.equal(
    (html.match(/\srequired(?:[\s=>])/g) ?? []).length,
    props.required ? 2 : 0,
  );
  assert.equal(
    /value="quarter"[^>]*\sdisabled(?:[\s=>])/.test(html),
    props.options[1].disabled,
  );
  assert.equal(html.includes("shlz-segment__icon"), withIcon);
  assert.equal(html.includes('aria-hidden="true"'), withIcon);
  assert.equal(
    html.includes('href="/sprite.svg#shlz-icon-calendar-interface"'),
    withIcon,
  );
};
const checkboxCases = {
  size: ["large", "medium"],
  checked: ["false", "true"],
  disabled: ["false", "true"],
  indeterminate: ["false", "true"],
};
const checkCheckbox = async (key, value) => {
  assert.ok(ShlzCheckbox && checkboxCases[key]?.includes(value));
  const props = { label: "Agreement", modelValue: false };
  if (key === "size") props.size = value;
  else if (key === "checked") props.modelValue = value === "true";
  else props[key] = value === "true";
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzCheckbox, props) }),
  );
  assert.match(html, /^<label\b[^>]*shlz-choice/);
  assert.match(html, /<input\b[^>]*type="checkbox"/);
  assert.equal(html.includes("shlz-checkbox--sm"), props.size === "medium");
  assert.equal(/\schecked(?:[\s=>])/.test(html), props.modelValue);
  assert.equal(/\sdisabled(?:[\s=>])/.test(html), !!props.disabled);
  assert.doesNotMatch(html, /indeterminate/);
  assert.match(html, />Agreement<\/label>$/);
};
const checkIcon = async (mode) => {
  assert.ok(ShlzIcon);
  assert.ok(["decorative", "named"].includes(mode));
  const named = mode === "named";
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(ShlzIcon, {
          name: "search",
          spriteUrl: "/sprite.svg",
          label: named ? " Search " : " ",
        }),
    }),
  );
  assert.match(html, /^<svg\b/);
  assert.ok(html.includes('href="/sprite.svg#shlz-icon-search"'));
  assert.equal(html.includes('aria-hidden="true"'), !named);
  assert.equal(html.includes('role="img"'), named);
  assert.equal(html.includes('aria-label="Search"'), named);
};
const statusCases = new Set([
  "blue",
  "green",
  "bright-green",
  "source-blue",
  "orange",
  "purple",
  "cyan",
  "pink",
  "neutral",
]);
const checkStatus = async (paint) => {
  assert.ok(ShlzStatus && statusCases.has(paint));
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(ShlzStatus, {
          text: paint === "blue" ? "<По умолчанию>" : paint,
          ...(paint === "blue" ? {} : { paint }),
          id: `status-${paint}`,
          class: "oracle-consumer",
          role: "status",
          "aria-live": "polite",
          tabindex: 0,
          onClick: () => {},
          "data-oracle": paint,
        }),
    }),
  );
  assert.match(html, /^<span\b/);
  assert.match(
    html,
    /class="shlz-status(?: shlz-status--[^ ]+)? oracle-consumer"/,
  );
  assert.equal(html.includes(`shlz-status--${paint}`), paint !== "blue");
  assert.ok(html.includes(`id="status-${paint}"`));
  assert.ok(html.includes(`data-oracle="${paint}"`));
  assert.doesNotMatch(html, / role=| aria-live=| tabindex=| onClick=/);
  if (paint === "blue") assert.match(html, /&lt;По умолчанию&gt;/);
};
const fileRowCases = {
  primary: ["link", "readonly"],
  visual: ["absent", "image", "icon"],
  meta: ["absent", "present"],
  actions: ["none", "enabled", "disabled", "multiple"],
  error: ["absent", "present"],
  anchorOptions: ["absent", "present"],
};
const fileRowActions = (value) => {
  if (value === "none") return [];
  const actions = [
    {
      id: "remove",
      label: "Remove report.pdf",
      icon: { name: "trash", spriteUrl: "/sprite.svg" },
      disabled: value === "disabled",
    },
  ];
  if (value === "multiple")
    actions.push({
      id: "download",
      label: "Download report.pdf",
      icon: { name: "download", spriteUrl: "/sprite.svg" },
      disabled: false,
    });
  return actions;
};
const fileRowProps = (key, value) => {
  const props = { name: "report.pdf", href: "/report.pdf" };
  if (key === "primary" && value === "readonly") props.href = "   ";
  if (key === "visual" && value === "image")
    props.visual = { kind: "image", src: "/preview.png" };
  if (key === "visual" && value === "icon")
    props.visual = { kind: "icon", name: "file-pdf", spriteUrl: "/sprite.svg" };
  if (key === "meta" && value === "present") props.meta = "PDF · 2.4 MB";
  if (key === "actions") props.actions = fileRowActions(value);
  if (key === "error") props.error = value === "present" ? "Rejected" : " ";
  if (key === "anchorOptions" && value === "present")
    Object.assign(props, { target: "_blank", rel: "noopener", download: true });
  return props;
};
const checkFileRow = async (key, value) => {
  assert.ok(fileRowCases[key]?.includes(value));
  const props = fileRowProps(key, value);
  const html = await renderToString(
    createSSRApp({ render: () => h(ShlzFileRow, props) }),
  );
  assert.match(html, /^<div\b[^>]*shlz-file-row/);
  assert.match(html, /title="report.pdf"/);
  assert.doesNotMatch(html, /^<(?:a|button)\b/);
  const readonly = key === "primary" && value === "readonly";
  assert.equal(/<a\b/.test(html), !readonly);
  assert.equal(html.includes("shlz-file-row__title"), readonly);
  if (key === "visual") {
    assert.equal(html.includes("shlz-file-row__visual"), value !== "absent");
    if (value === "image")
      assert.match(html, /<img\b[^>]*\salt(?:="")?(?:\s|\/?>)/);
    if (value === "icon") assert.match(html, /<svg\b[^>]*aria-hidden="true"/);
  }
  if (key === "meta")
    assert.equal(html.includes("shlz-file-row__meta"), value === "present");
  if (key === "actions") {
    const expected = { none: 0, enabled: 1, disabled: 1, multiple: 2 }[value];
    assert.equal((html.match(/type="button"/g) ?? []).length, expected);
    assert.equal(/\sdisabled(?:[\s=>])/.test(html), value === "disabled");
  }
  if (key === "error") {
    const present = value === "present";
    assert.equal(html.includes('aria-invalid="true"'), present);
    assert.equal(html.includes("aria-describedby="), present);
    assert.equal(html.includes("Rejected"), present);
  }
  if (key === "anchorOptions") {
    const present = value === "present";
    assert.equal(html.includes('target="_blank"'), present);
    assert.equal(html.includes('rel="noopener"'), present);
    assert.doesNotMatch(html, /\sdownload="false"/);
    assert.equal(/\sdownload(?:[\s=>])/.test(html), present);
  }
};
const render = (props = {}) =>
  renderToString(
    createSSRApp({ render: () => h(ShlzButton, props, () => "Action") }),
  );
const [, , , set, member] = process.argv;
const check = async (setId, value) => {
  const props = {};
  if (setId === "vue-button.variant") props.variant = value;
  else if (setId === "vue-button.size") props.size = value;
  else if (setId === "vue-button.type") props.type = value;
  else if (setId === "vue-button.disabled") props.disabled = value === "true";
  else if (setId === "vue-button.iconOnly") {
    props.iconOnly = value === "true";
    props["aria-label"] = "Action";
  } else if (setId === "vue-button.iconSize") {
    const [iconOnly, size] = value.split(":");
    props.iconOnly = iconOnly === "true";
    props.size = size;
  } else throw new Error(`Unknown set ${setId}`);
  const html = await render(props);
  if (setId === "vue-button.iconSize") {
    const expectedSize =
      props.iconOnly && props.size === "xs" ? "sm" : props.size;
    assert.equal(html.includes("shlz-button--xs"), expectedSize === "xs");
    assert.equal(html.includes("shlz-button--sm"), expectedSize === "sm");
    assert.equal(html.includes("shlz-button--icon"), props.iconOnly);
  }
  assert.match(html, /^<button\b/);
  assert.match(html, /shlz-button/);
  assert.match(html, /type="(?:button|submit|reset)"/);
  if (setId === "vue-button.variant")
    assert.equal(html.includes(`shlz-button--${value}`), value !== "neutral");
  if (setId === "vue-button.size")
    assert.equal(html.includes(`shlz-button--${value}`), value !== "md");
  if (setId === "vue-button.type") assert.ok(html.includes(`type="${value}"`));
  if (setId === "vue-button.disabled")
    assert.equal(/\sdisabled(?:[\s=>])/.test(html), value === "true");
  if (setId === "vue-button.iconOnly")
    assert.equal(html.includes("shlz-button--icon"), value === "true");
};
if (set === "vue-date-picker.contract") {
  assert.ok(ShlzDatePicker);
  for (const [mode, modelValue] of [
    ["single", "2026-08-12"],
    ["range", null],
  ]) {
    const html = await renderToString(
      h(ShlzDatePicker, {
        id: "picker",
        mode,
        modelValue,
        label: "Date",
        endLabel: "End",
        calendarLabel: "Dates",
      }),
    );
    assert.equal(html, '<div id="picker"></div>');
  }
} else if (set === "vue-calendar-grid.contract") {
  assert.ok(ShlzCalendarGrid);
  for (const expandedIds of [[], ["row"]]) {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            ShlzCalendarGrid,
            { expandedIds },
            {
              default: ({ isExpanded }) =>
                h("table", { "data-open": String(isExpanded("row")) }),
            },
          ),
      }),
    );
    assert.match(html, /class="shlz-calendar-grid"/);
    assert.ok(html.includes(`<table data-open="${expandedIds.length > 0}">`));
  }
} else if (set === "vue-table.contract") await checkTable(member);
else if (set?.startsWith("vue-badge."))
  await checkBadge(set.slice("vue-badge.".length), member);
else if (set?.startsWith("vue-empty-state."))
  await checkEmptyState(set.slice("vue-empty-state.".length), member);
else if (set?.startsWith("vue-input."))
  await checkField(set.slice("vue-input.".length), member);
else if (set?.startsWith("vue-textarea."))
  await checkTextarea(set.slice("vue-textarea.".length), member);
else if (set?.startsWith("vue-select."))
  await checkSelect(set.slice("vue-select.".length), member);
else if (set?.startsWith("vue-tabs."))
  await checkTabs(set.slice("vue-tabs.".length), member);
else if (set?.startsWith("vue-pagination."))
  await checkPagination(set.slice("vue-pagination.".length), member);
else if (set === "vue-avatar.variant") await checkAvatar(member);
else if (set?.startsWith("vue-tag."))
  await checkTag(set.slice("vue-tag.".length), member);
else if (set === "vue-link.mode") await checkLink(member);
else if (set?.startsWith("vue-modal."))
  await checkModal(set.slice("vue-modal.".length), member);
else if (set === "vue-dropdown-menu.layout") await checkDropdownMenu(member);
else if (set === "vue-popover.placement") await checkPopover(member);
else if (set?.startsWith("vue-switch."))
  await checkSwitch(set.slice("vue-switch.".length), member);
else if (set?.startsWith("vue-radio."))
  await checkRadio(set.slice("vue-radio.".length), member);
else if (set?.startsWith("vue-segment."))
  await checkSegment(set.slice("vue-segment.".length), member);
else if (set === "vue-tooltip.placement") await checkTooltip(member);
else if (set?.startsWith("vue-checkbox."))
  await checkCheckbox(set.slice("vue-checkbox.".length), member);
else if (set === "vue-icon.mode") await checkIcon(member);
else if (set?.startsWith("vue-file-row."))
  await checkFileRow(set.slice("vue-file-row.".length), member);
else if (set === "vue-status.paint") await checkStatus(member);
else if (set) await check(set, member);
else {
  for (const tableCase of tableCases) await checkTable(tableCase);
  for (const [mode, members] of Object.entries(badgeCases)) {
    for (const badgeMember of members) await checkBadge(mode, badgeMember);
  }
  for (const [key, values] of Object.entries(emptyStateCases)) {
    for (const value of values) await checkEmptyState(key, value);
  }
  for (const [key, values] of Object.entries(fileRowCases)) {
    for (const value of values) await checkFileRow(key, value);
  }
  for (const [key, values] of Object.entries(fieldCases)) {
    for (const value of values) await checkField(key, value);
  }
  for (const [key, values] of Object.entries(textareaCases)) {
    for (const value of values) await checkTextarea(key, value);
  }
  for (const [key, values] of Object.entries(selectCases)) {
    for (const value of values) await checkSelect(key, value);
  }
  for (const [key, values] of Object.entries(tabsCases)) {
    for (const value of values) await checkTabs(key, value);
  }
  for (const [key, values] of Object.entries(paginationCases)) {
    for (const value of values) await checkPagination(key, value);
  }
  for (const variant of avatarCases) await checkAvatar(variant);
  for (const [key, values] of Object.entries(tagCases)) {
    for (const value of values) await checkTag(key, value);
  }
  for (const mode of Object.keys(linkModes)) await checkLink(mode);
  for (const axis of ["modelValue", "backdropClose", "closeLabel"])
    for (const value of ["true", "false"]) await checkModal(axis, value);
  for (const layout of ["default", "scrollable"])
    await checkDropdownMenu(layout);
  for (const placement of popoverPlacements) await checkPopover(placement);
  for (const [key, values] of Object.entries(switchCases)) {
    for (const value of values) await checkSwitch(key, value);
  }
  for (const [key, values] of Object.entries(radioCases)) {
    for (const value of values) await checkRadio(key, value);
  }
  for (const [key, values] of Object.entries(segmentCases)) {
    for (const value of values) await checkSegment(key, value);
  }
  for (const placement of tooltipPlacements) await checkTooltip(placement);
  for (const [key, values] of Object.entries(checkboxCases)) {
    for (const value of values) await checkCheckbox(key, value);
  }
  await checkIcon("decorative");
  await checkIcon("named");
  for (const paint of statusCases) await checkStatus(paint);
  for (const [id, values] of Object.entries({
    variant: ["neutral", "primary", "text"],
    size: ["md", "sm", "xs"],
    type: ["button", "submit", "reset"],
    disabled: ["false", "true"],
    iconOnly: ["false", "true"],
    iconSize: [
      "false:md",
      "false:sm",
      "false:xs",
      "true:md",
      "true:sm",
      "true:xs",
    ],
  })) {
    for (const value of values) await check(`vue-button.${id}`, value);
  }
  assert.match(await render(), /type="button"/);
}
