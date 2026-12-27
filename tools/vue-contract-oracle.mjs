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
  ShlzButton,
  ShlzCheckbox,
  ShlzIcon,
  ShlzInput,
  ShlzTextarea,
  ShlzLink,
  ShlzRadio,
  ShlzSegment,
  ShlzSwitch,
} = await import(pathToFileURL(resolvedModule));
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
if (set?.startsWith("vue-input."))
  await checkField(set.slice("vue-input.".length), member);
else if (set?.startsWith("vue-textarea."))
  await checkTextarea(set.slice("vue-textarea.".length), member);
else if (set === "vue-avatar.variant") await checkAvatar(member);
else if (set === "vue-link.mode") await checkLink(member);
else if (set?.startsWith("vue-switch."))
  await checkSwitch(set.slice("vue-switch.".length), member);
else if (set?.startsWith("vue-radio."))
  await checkRadio(set.slice("vue-radio.".length), member);
else if (set?.startsWith("vue-segment."))
  await checkSegment(set.slice("vue-segment.".length), member);
else if (set?.startsWith("vue-checkbox."))
  await checkCheckbox(set.slice("vue-checkbox.".length), member);
else if (set === "vue-icon.mode") await checkIcon(member);
else if (set) await check(set, member);
else {
  for (const [key, values] of Object.entries(fieldCases)) {
    for (const value of values) await checkField(key, value);
  }
  for (const [key, values] of Object.entries(textareaCases)) {
    for (const value of values) await checkTextarea(key, value);
  }
  for (const variant of avatarCases) await checkAvatar(variant);
  for (const mode of Object.keys(linkModes)) await checkLink(mode);
  for (const [key, values] of Object.entries(switchCases)) {
    for (const value of values) await checkSwitch(key, value);
  }
  for (const [key, values] of Object.entries(radioCases)) {
    for (const value of values) await checkRadio(key, value);
  }
  for (const [key, values] of Object.entries(segmentCases)) {
    for (const value of values) await checkSegment(key, value);
  }
  for (const [key, values] of Object.entries(checkboxCases)) {
    for (const value of values) await checkCheckbox(key, value);
  }
  await checkIcon("decorative");
  await checkIcon("named");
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
