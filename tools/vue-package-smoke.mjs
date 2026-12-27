import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const root = process.cwd();
const dir = mkdtempSync(path.join(tmpdir(), "shlz-vue-consumer-"));
const run = (args, cwd = root) =>
  execFileSync(path.join(path.dirname(process.execPath), "npm"), args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
try {
  run(["run", "build:packages"]);
  const tarballs = path.join(dir, "tarballs");
  mkdirSync(tarballs);
  const targets = ["tokens", "styles", "icons", "vue"].map((name) => {
    const packed = JSON.parse(
      run(
        ["pack", "--json", "--pack-destination", tarballs],
        path.join(root, "packages", name),
      ),
    );
    return path.join(
      tarballs,
      (Array.isArray(packed) ? packed[0] : Object.values(packed)[0]).filename,
    );
  });
  writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({ private: true, type: "module" }),
  );
  run(
    [
      "install",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      ...targets,
      "vue@3.5.42",
      "typescript@5.9.2",
    ],
    dir,
  );
  writeFileSync(
    path.join(dir, "consumer.ts"),
    String.raw`import { h, ref } from 'vue';
import { ShlzCheckbox, ShlzIcon, ShlzInput, ShlzTextarea, type CheckboxProps, type CheckboxHandle, type InputProps, type InputHandle, type TextareaProps, type TextareaHandle } from '@shlz/vue';
type Field = InstanceType<typeof ShlzInput>['$props'];
const field: Field = { modelValue: 'draft', label: 'Draft', type: 'text', size: 'medium', name: 'draft', readonly: true, 'onUpdate:modelValue': value => value.trim(), onInput: event => event.preventDefault() };
const typedField: InputProps = field; h(ShlzInput, typedField);
const focusInput = (handle: InputHandle) => handle.element?.focus(); void focusInput;
type Multiline = InstanceType<typeof ShlzTextarea>['$props'];
const multiline: Multiline = { modelValue: 'first\nsecond', label: 'Comment', name: 'comment', maxlength: 500, wrap: 'soft', 'onUpdate:modelValue': value => value.trim(), onInput: event => event.preventDefault() };
const typedMultiline: TextareaProps = multiline; h(ShlzTextarea, typedMultiline);
const focusTextarea = (handle: TextareaHandle) => handle.element?.focus(); void focusTextarea;
import { ShlzPagination, type PaginationDirection, type PaginationHandle, type PaginationItem, type PaginationNavigate, type PaginationPageValue, type PaginationProps } from '@shlz/vue';
const paginationValue: PaginationPageValue = 'last'; void paginationValue;
const paginationItems = [{kind:'page',value:1,href:'/results?page=1'},{kind:'ellipsis',key:'tail'},{kind:'page',value:'last',href:'/results?page=last',label:'Last page'}] as const satisfies readonly PaginationItem[];
const paginationProps = {label:'Result pages',spriteUrl:'/icons.svg',current:1,items:paginationItems,previous:{href:null,unavailableLabel:'Previous unavailable'},next:{href:'/results?page=last',label:'Next page'}} satisfies PaginationProps;
h(ShlzPagination, paginationProps);
const focusPagination = (handle: PaginationHandle) => handle.element?.focus(); void focusPagination;
const observePagination = (payload: PaginationNavigate) => { payload.event.preventDefault(); if (payload.kind === 'page') String(payload.value); }; void observePagination;
// @ts-expect-error totals and window generation are application-owned
const paginationTotals: PaginationProps = {...paginationProps,totalPages:42}; void paginationTotals;
// @ts-expect-error a landmark label is required
const paginationNoLabel: PaginationProps = {...paginationProps,label:undefined}; void paginationNoLabel;
// @ts-expect-error the application supplies the sprite URL
const paginationNoSprite: PaginationProps = {...paginationProps,spriteUrl:undefined}; void paginationNoSprite;
// @ts-expect-error a page destination is required
const paginationMissingHref: PaginationItem = {kind:'page',value:2}; void paginationMissingHref;
// @ts-expect-error an ellipsis needs a stable key
const paginationMissingKey: PaginationItem = {kind:'ellipsis'}; void paginationMissingKey;
// @ts-expect-error ellipses have no destination
const paginationEllipsisHref: PaginationItem = {kind:'ellipsis',key:'tail',href:'/results'}; void paginationEllipsisHref;
// @ts-expect-error unavailable directions cannot carry destinations
const paginationUnavailableHref: PaginationDirection = {href:null,unavailableLabel:'Unavailable',label:'Previous'}; void paginationUnavailableHref;
// @ts-expect-error available directions require an accessible label
const paginationMissingLabel: PaginationDirection = {href:'/results?page=2'}; void paginationMissingLabel;
import { ShlzRadio, type RadioProps, type RadioHandle } from '@shlz/vue';
import { ShlzSwitch, type SwitchProps, type SwitchHandle } from '@shlz/vue';
import { ShlzLink, type LinkProps, type LinkHandle } from '@shlz/vue';
import { ShlzAvatar, type AvatarContent, type AvatarProps } from '@shlz/vue';
type Identity = InstanceType<typeof ShlzAvatar>['$props'];
const initials: AvatarContent = {kind:'text',text:'АП'};
const identity: Identity = {content:initials, label:'Анна Петрова',size:24};
const typedIdentity: AvatarProps = identity; h(ShlzAvatar, typedIdentity);
// @ts-expect-error images require src
const missingSource: Identity = {content:{kind:'image'}}; void missingSource;
// @ts-expect-error only one representation at a time
const ambiguous: Identity = {content:{kind:'text',text:'A',src:'avatar.svg'}}; void ambiguous;
// @ts-expect-error no badge representation
const unsupported: Identity = {content:{kind:'badge'}}; void unsupported;
// @ts-expect-error unsupported diameter
const wrongDiameter: Identity = {...identity,size:48}; void wrongDiameter;
type Destination = InstanceType<typeof ShlzLink>['$props'];
const destination: Destination = {href:'#preferences', rel:'noopener', target:'_self', onClick: e=>e.preventDefault()};
const typedLink: LinkProps = destination; h(ShlzLink, typedLink, ()=>'Settings');
const unavailable: Destination = {href:null}; void unavailable;
const focusLink = (handle:LinkHandle) => handle.element?.focus(); void focusLink;
// @ts-expect-error href is required even for unavailable content
const missingHref: Destination = {}; void missingHref;
// @ts-expect-error router objects are not URLs
const routerObject: Destination = {href:{name:'settings'}}; void routerObject;
type Setting = InstanceType<typeof ShlzSwitch>['$props'];
const setting: Setting = {label:'Alerts',modelValue:false,size:'small','onUpdate:modelValue': next => { const enabled:boolean = next; void enabled; }};
const typedSetting: SwitchProps = setting; h(ShlzSwitch, typedSetting);
const focusSwitch = (handle: SwitchHandle) => handle.element?.focus(); void focusSwitch;
// @ts-expect-error a boolean model is required
const stringSetting: Setting = {...setting,modelValue:'true'}; void stringSetting;
// @ts-expect-error mixed state is not a switch state
const mixedSetting: Setting = {...setting,indeterminate:true}; void mixedSetting;
// @ts-expect-error the adapter owns the role
const conflictingRole: Setting = {...setting,role:'checkbox'}; void conflictingRole;
// @ts-expect-error checked is controlled by the model
const checkedSetting: Setting = {...setting,checked:true}; void checkedSetting;
// @ts-expect-error only medium and small tracks
const largeSetting: Setting = {...setting,size:'large'}; void largeSetting;
type Option = InstanceType<typeof ShlzRadio>['$props'];
const option: Option = { label:'Mail', name:'delivery', value:'mail', modelValue:null, 'onUpdate:modelValue': next => next.trim() };
const typedOption: RadioProps = option; h(ShlzRadio, typedOption);
const focusRadio = (handle: RadioHandle) => handle.element?.focus(); void focusRadio;
// @ts-expect-error a native group name is required
const anonymous: Option = { label:'Mail', value:'mail', modelValue:null }; void anonymous;
// @ts-expect-error models are strings or null
const booleanOption: Option = { ...option, modelValue:true }; void booleanOption;
// @ts-expect-error option values are strings
const numberOption: Option = { ...option, value:1 }; void numberOption;
// @ts-expect-error selection is owned by the model
const checkedOption: Option = { ...option, checked:true }; void checkedOption;
type Choice = InstanceType<typeof ShlzCheckbox>['$props'];
const choice: Choice = { modelValue: false, label: 'Agreement', name: 'agreement', value: 'yes', size: 'medium', indeterminate: true, 'onUpdate:modelValue': value => !value, onChange: event => event.preventDefault() };
const typedChoice: CheckboxProps = choice; h(ShlzCheckbox, typedChoice);
const focusCheckbox = (handle: CheckboxHandle) => handle.element?.focus(); void focusCheckbox;
// @ts-expect-error a visible label is required
const choiceNoLabel: Choice = { modelValue: false }; void choiceNoLabel;
// @ts-expect-error only boolean models
const choiceString: Choice = { ...choice, modelValue: 'yes' }; void choiceString;
// @ts-expect-error Checkbox owns its native type
const choiceType: Choice = { ...choice, type: 'checkbox' }; void choiceType;
// @ts-expect-error unsupported size
const choiceSize: Choice = { ...choice, size: 'small' }; void choiceSize;
// @ts-expect-error a visible label is required
const multilineNoLabel: Multiline = { modelValue: '' }; void multilineNoLabel;
// @ts-expect-error only string values
const multilineNumeric: Multiline = { ...multiline, modelValue: 1 }; void multilineNumeric;
// @ts-expect-error textarea has one source-backed shell
const multilineSize: Multiline = { ...multiline, size: 'medium' }; void multilineSize;
// @ts-expect-error input-only type is not a textarea attribute
const multilineType: Multiline = { ...multiline, type: 'text' }; void multilineType;
// @ts-expect-error a visible label is required
const noLabel: Field = { modelValue: '' }; void noLabel;
// @ts-expect-error only string values
const numeric: Field = { ...field, modelValue: 1 }; void numeric;
// @ts-expect-error not a checkable control
const checkbox: Field = { ...field, type: 'checkbox' }; void checkbox;
// @ts-expect-error unsupported size
const small: Field = { ...field, size: 'small' }; void small;
type IconProps = InstanceType<typeof ShlzIcon>['$props'];
const search: IconProps = { name: 'search', spriteUrl: '/icons.svg', label: 'Search' };
h(ShlzIcon, search);
// @ts-expect-error names come from the public icon catalog
const unknownIcon: IconProps = { name: 'not-an-shlz-icon', spriteUrl: '/icons.svg' }; void unknownIcon;
// @ts-expect-error the application supplies the sprite URL
const missingSprite: IconProps = { name: 'search' }; void missingSprite;
import { ShlzButton, type ButtonHandle, type ButtonVariant, type ButtonSize } from '@shlz/vue';
const buttonRef = ref<InstanceType<typeof ShlzButton> | null>(null);
const native: HTMLButtonElement | null | undefined = buttonRef.value?.element; void native;
// @ts-expect-error exposed element is a button, not a string
const wrongElement: string = buttonRef.value?.element; void wrongElement;
type PublicProps = InstanceType<typeof ShlzButton>['$props'];
const attrs: PublicProps = { name: 'command', value: 'save', form: 'editor', 'aria-label': 'Save', onClick(event) { const mouse: MouseEvent = event; mouse.preventDefault(); } };
h(ShlzButton, attrs);
// @ts-expect-error click handler receives MouseEvent, not a string
const badEvent: PublicProps = { onClick(event: string) {} }; void badEvent;
// @ts-expect-error native button type is a closed set
const badType: PublicProps = { type: 'navigation' }; void badType;
declare const dynamicIcon: boolean;
const dynamicSafe: PublicProps[] = [{ iconOnly: dynamicIcon }, { iconOnly: dynamicIcon, size: 'md' }, { iconOnly: dynamicIcon, size: 'sm' }]; void dynamicSafe;
// @ts-expect-error a dynamic boolean cannot guarantee that xs is not icon-only
const dynamicUnsafe: PublicProps = { iconOnly: dynamicIcon, size: 'xs' }; void dynamicUnsafe;
const validIcon: PublicProps = { iconOnly: true, size: 'sm', 'aria-label': 'Add' }; void validIcon;
const validSmall: PublicProps = { size: 'xs' }; void validSmall;
// @ts-expect-error xs is not a supported icon-only size
const invalidIcon: PublicProps = { iconOnly: true, size: 'xs' }; void invalidIcon;
const variant: ButtonVariant = 'primary'; const size: ButtonSize = 'sm';
h(ShlzButton, { variant, size, disabled: false, type: 'submit' }, () => 'Save');
const focus = (handle: ButtonHandle) => handle.element?.focus(); void focus;
// @ts-expect-error unsupported mode
const invalid: ButtonVariant = 'loading'; void invalid;
`,
  );
  run(
    [
      "exec",
      "tsc",
      "--",
      "--noEmit",
      "--strict",
      "--skipLibCheck",
      "--module",
      "NodeNext",
      "--target",
      "ES2022",
      "consumer.ts",
    ],
    dir,
  );
  writeFileSync(
    path.join(dir, "consumer.mjs"),
    String.raw`import assert from 'node:assert/strict';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { ShlzButton, ShlzCheckbox, ShlzIcon, ShlzInput, ShlzPagination, ShlzTextarea } from '@shlz/vue';
const fields = () => renderToString(createSSRApp({render: () => ['first','second'].map(id => h(ShlzInput, {id,label:id,modelValue:'a&b',error:'Check', 'aria-describedby':'hint'}))}));
const textareas = () => renderToString(createSSRApp({render: () => ['first','second'].map(id => h(ShlzTextarea, {id,label:id,modelValue:'a&b\nsecond',error:'Check', 'aria-describedby':'hint', maxlength:500}))}));
const pagination = () => renderToString(createSSRApp({render: () => h(ShlzPagination,{label:'Result pages',spriteUrl:'/icons.svg',current:1,items:[{kind:'page',value:1,href:'/results?page=1'},{kind:'ellipsis',key:'tail'},{kind:'page',value:2,href:'/results?page=2'}],previous:{href:null,unavailableLabel:'Previous unavailable'},next:{href:'/results?page=2',label:'Next page'}})}));
for (const label of ['', '   ']) {
  const warnings = [];
  const app = createSSRApp({render: () => h(ShlzInput, {label, modelValue:''})});
  app.config.warnHandler = warning => warnings.push(warning);
  await renderToString(app);
  assert.ok(warnings.some(warning => warning.includes('custom validator') && warning.includes('label')));
}
const markup = await fields();
assert.equal(markup, await fields());
const links = [...markup.matchAll(/aria-describedby="hint ([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(links).size, 2);
for (const id of links) assert.ok(markup.includes('id="'+id+'"'));
assert.match(markup, /value="a&amp;b"/);
assert.match(markup, /aria-invalid="true"/);
import { ShlzRadio, ShlzSwitch, ShlzLink, ShlzAvatar } from '@shlz/vue';
const renderAvatar = (content,label) => renderToString(createSSRApp({render:()=>h(ShlzAvatar,{content,label,role:'button',tabindex:0})}));
const marker = await renderAvatar({kind:'text',text:'A&B'},' Anna ');
assert.match(marker,/shlz-avatar--32/); assert.match(marker,/aria-label="Anna"/); assert.match(marker,/A&amp;B/);
assert.doesNotMatch(marker,/button|tabindex/);
const portrait = await renderAvatar({kind:'image',src:'/photo.jpg'},'Anna');
assert.match(portrait,/alt="Anna"/); assert.doesNotMatch(portrait,/aria-label/);
const renderLink = href => renderToString(createSSRApp({render:()=>h(ShlzLink,{href,rel:'noopener',target:'_self',tabindex:0,role:'button',disabled:true,'aria-disabled':'true'},()=> 'A & B')}));
const [anchorMarkup,spanMarkup] = await Promise.all([renderLink('#draft'),renderLink(null)]);
assert.doesNotMatch(anchorMarkup,/disabled|role=/);
assert.match(anchorMarkup,/^<a /); assert.match(anchorMarkup,/href="#draft"/); assert.match(anchorMarkup,/A &amp; B/);
assert.match(spanMarkup,/^<span /); assert.match(spanMarkup,/shlz-link--disabled/); assert.doesNotMatch(spanMarkup,/href=|target=|tabindex=|rel=/);
const renderSwitch = modelValue => renderToString(createSSRApp({render:()=>h(ShlzSwitch,{label:'Alerts',modelValue,role:'button','aria-checked':'mixed',checked:!modelValue})}));
const [onMarkup,offMarkup] = await Promise.all([renderSwitch(true),renderSwitch(false)]);
assert.match(onMarkup,/role="switch"/);
assert.match(onMarkup,/type="checkbox"/);
assert.match(onMarkup,/checked/);
assert.doesNotMatch(offMarkup,/checked|mixed/);
const radios = modelValue => renderToString(createSSRApp({render: () => ['mail','phone'].map(value => h(ShlzRadio,{name:'delivery',modelValue,label:value,value}))}));
const [chosen,empty] = await Promise.all([radios('phone'), radios(null)]);
assert.equal((chosen.match(/type="radio"/g) ?? []).length, 2);
assert.equal((chosen.match(/checked/g) ?? []).length, 1);
assert.match(chosen, /value="phone"[^>]*checked/);
assert.doesNotMatch(empty, /checked/);
const checkboxes = () => renderToString(createSSRApp({render: () => ['first','second'].map((id, index) => h(ShlzCheckbox, {id,label:id,modelValue:index === 1,indeterminate:index === 0,size:index === 0 ? 'medium' : 'large'}))}));
const checkboxMarkup = await checkboxes();
assert.equal(checkboxMarkup, await checkboxes());
assert.equal((checkboxMarkup.match(/type="checkbox"/g) ?? []).length, 2);
assert.equal((checkboxMarkup.match(/checked/g) ?? []).length, 1);
assert.match(checkboxMarkup, /shlz-checkbox--sm/);
assert.doesNotMatch(checkboxMarkup, /indeterminate/);
const textareaMarkup = await textareas();
assert.equal(textareaMarkup, await textareas());
assert.equal((textareaMarkup.match(/<textarea/g) ?? []).length, 2);
assert.match(textareaMarkup, /<textarea[^>]*maxlength="500"[^>]*>a&amp;b\nsecond<\/textarea>/);
const textareaLinks = [...textareaMarkup.matchAll(/aria-describedby="hint ([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(textareaLinks).size, 2);
for (const id of textareaLinks) assert.ok(textareaMarkup.includes('id="'+id+'"'));
const paginationMarkup = await pagination();
assert.match(paginationMarkup,/^<nav[^>]*shlz-pagination/);
assert.match(paginationMarkup,/aria-label="Result pages"/);
assert.equal((paginationMarkup.match(/aria-current="page"/g) ?? []).length,1);
assert.equal((paginationMarkup.match(/<a\b/g) ?? []).length,3);
assert.match(paginationMarkup,/aria-disabled="true"/);
assert.match(paginationMarkup,/shlz-pagination__item--ellipsis/);
assert.match(paginationMarkup,/icons\.svg#shlz-icon-arrow-(left|right)-md/);
const image = label => renderToString(createSSRApp({render: () => h(ShlzIcon, {name:'search',spriteUrl:'/icons.svg',label,role:'button',tabindex:0,'aria-labelledby':'wrong',viewBox:'wrong'})}));
const [hidden, named] = await Promise.all([image('  '), image(' Search ')]);
assert.match(hidden, /aria-hidden="true"/);
assert.doesNotMatch(hidden, /aria-label|role=|tabindex|wrong/);
assert.match(named, /role="img"/);
assert.match(named, /aria-label="Search"/);
assert.doesNotMatch(named, /aria-hidden|wrong/);
assert.ok(named.includes('href="/icons.svg#shlz-icon-search"'));
assert.ok(named.includes('viewBox="0 0 24 24"'));
assert.equal(typeof window, 'undefined'); assert.equal(typeof document, 'undefined');
const render = (label, props={}) => renderToString(createSSRApp({render: () => h(ShlzButton, props, () => label)}));
const [a,b] = await Promise.all([render('First'), render('Second', {variant:'primary',size:'sm',disabled:true,'aria-label':'Save',class:'custom'})]);
assert.match(a, /type="button"/); assert.match(a, />First<\/button>/); assert.ok(!a.includes('Second'));
assert.match(b, /disabled/); assert.match(b, /shlz-button--primary/); assert.match(b, /shlz-button--sm/); assert.match(b, /custom/); assert.match(b, /aria-label="Save"/); assert.ok(!b.includes('First'));
console.log('Packed Vue consumer: types, server-safe import, SSR and isolated requests passed');
`,
  );
  process.stdout.write(
    execFileSync(process.execPath, ["consumer.mjs"], {
      cwd: dir,
      env: { ...process.env, NODE_ENV: "development" },
      encoding: "utf8",
    }),
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
