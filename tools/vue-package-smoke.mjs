import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import {
  realpathSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { checkQuickstarts } from "./packed-quickstarts.mjs";

const root = process.cwd();
const workspace = mkdtempSync(
  path.join(realpathSync(tmpdir()), "shlz-vue-consumer-"),
);
const run = (args, cwd = root) =>
  execFileSync(path.join(path.dirname(process.execPath), "npm"), args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
try {
  run(["run", "build:packages"]);
  const tarballs = path.join(workspace, "tarballs");
  mkdirSync(tarballs);
  const pack = (name) => {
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
  };
  const coreTargets = ["tokens", "styles", "icons", "behaviors"].map(pack);
  const targets = [...coreTargets, pack("vue")];
  const runtimeVersion = "3.5.42";
  for (const version of ["3.5.0", runtimeVersion]) {
    console.log(`Checking packed consumer with Vue ${version}`);
    checkConsumer(path.join(workspace, version), targets, version);
  }
  const core = path.join(workspace, "core");
  installConsumer(core, coreTargets);
  const consumer = createRequire(path.join(core, "package.json"));
  for (const name of ["vue", "@shlz/vue"])
    assert.throws(() => consumer.resolve(name), { code: "MODULE_NOT_FOUND" });
  await checkQuickstarts(core, path.join(workspace, runtimeVersion));
} finally {
  rmSync(workspace, { recursive: true, force: true });
}

function installConsumer(dir, targets) {
  mkdirSync(dir);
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
      "--strict-peer-deps",
    ],
    dir,
  );
}

function checkConsumer(dir, targets, version) {
  installConsumer(dir, [...targets, `vue@${version}`, "typescript@5.9.2"]);
  writeFileSync(
    path.join(dir, "consumer.ts"),
    String.raw`import { h, ref } from 'vue';
import {ShlzBarChart,type BarChartProps,type BarChartData} from '@shlz/vue';
const report:BarChartData={categories:[{id:'m',label:'Monday'}],series:[{id:'open',label:'Opened',values:[{categoryId:'m',value:3,displayValue:'3 requests'}]}]};
const chart:BarChartProps={data:report,plotLabel:'Requests',legendLabel:'Statuses',tableLabel:'Show data',tableCaption:'Report',categoryLabel:'Day',onVisibilityChange:ids=>ids.map(id=>id.trim())};
h(ShlzBarChart,chart);
// @ts-expect-error data must be complete
const incomplete:BarChartData={categories:[]};void incomplete;
import {ShlzRichTextToolbar,type RichTextToolbarProps,type RichTextToolbarGroup,type RichTextToolbarCommand} from '@shlz/vue';
const emphasis:RichTextToolbarCommand={id:'urgent',label:'Bold',icon:'bold-type',pressed:false};
const group:RichTextToolbarGroup={id:'type',label:'Style',commands:[emphasis]};
const toolbar:RichTextToolbarProps={label:'Format',spriteUrl:'/icons.svg',groups:[group],onCommand:id=>id.trim()};
h(ShlzRichTextToolbar,toolbar);
// @ts-expect-error a decorative icon must be a known sprite entry
const badIcon:RichTextToolbarCommand={...emphasis,icon:'not-a-shlz-icon'};void badIcon;
import {ShlzComposer,type ComposerProps,type ComposerState} from '@shlz/vue';
const draft:ComposerProps={id:'draft',label:'Draft',modelValue:'', 'onUpdate:modelValue':value=>value.trim()};
h(ShlzComposer,draft,{actions:({readonly}:ComposerState)=>String(readonly)});
// @ts-expect-error a Composer needs its controlled text
const missingDraft:ComposerProps={id:'draft',label:'Draft'}; void missingDraft;
import { ShlzSelect, type SelectProps } from '@shlz/vue';
const selectProps = {label:'Route',modelValue:'air',options:[{value:'',label:'Choose'},{value:'air',label:'Air'}],'onUpdate:modelValue':value=>value.toUpperCase()} satisfies SelectProps;
h(ShlzSelect,selectProps);
import { ShlzCheckbox, ShlzIcon, ShlzInput, ShlzStatus, ShlzTextarea, type CheckboxProps, type CheckboxHandle, type InputProps, type InputHandle, type StatusHandle, type StatusPaint, type StatusProps, type TextareaProps, type TextareaHandle, ShlzDocumentRow,type DocumentRowProps,type DocumentRowHandle, ShlzFileRow, type FileRowAction, type FileRowHandle, type FileRowProps, type FileRowVisual } from '@shlz/vue';
import { ShlzEmptyState, type EmptyStateHandle, type EmptyStateHeadingLevel, type EmptyStateProps, type EmptyStateSlots, type EmptyStateVariant } from '@shlz/vue';
const emptyVariants: EmptyStateVariant[] = ['fluid', 'simple', 'customize', 'basic'];
const emptyLevels: EmptyStateHeadingLevel[] = [2, 3, 4, 5, 6];
const emptyHandle = ref<EmptyStateHandle | null>(null); void emptyHandle;
const readEmptyElement = (handle: EmptyStateHandle) => handle.element; void readEmptyElement;
const emptyProps: EmptyStateProps = { id:'empty', class:'consumer', 'data-probe':'native-div-attribute', onClick:()=>undefined };
const emptySlots: EmptyStateSlots = { visual:()=>[h('svg',{'aria-hidden':'true'})], title:()=>[h('span','No results')], description:()=>[h('span','Change filters')], actions:()=>[h('button',{type:'button'},'Reset')] };
for (const emptyVariant of emptyVariants) for (const emptyLevel of emptyLevels) h(ShlzEmptyState,{...emptyProps,variant:emptyVariant,headingLevel:emptyLevel},{...emptySlots});
h(ShlzEmptyState,{visualLabel:' Named visual '},{}); h(ShlzEmptyState,{},{});
// @ts-expect-error unsupported variant is outside the closed set
h(ShlzEmptyState,{variant:'compact'});
// @ts-expect-error heading level 1 is outside the closed set
h(ShlzEmptyState,{headingLevel:1});
// @ts-expect-error default slot is not part of the public interface
const unsupportedEmptySlots: EmptyStateSlots = {default:()=>[]}; void unsupportedEmptySlots;
type Field = InstanceType<typeof ShlzInput>['$props'];
const field: Field = { modelValue: 'draft', label: 'Draft', type: 'text', size: 'medium', name: 'draft', readonly: true, 'onUpdate:modelValue': value => value.trim(), onInput: event => event.preventDefault() };
const typedField: InputProps = field; h(ShlzInput, typedField);
const focusInput = (handle: InputHandle) => handle.element?.focus(); void focusInput;
type Multiline = InstanceType<typeof ShlzTextarea>['$props'];
const multiline: Multiline = { modelValue: 'first\nsecond', label: 'Comment', name: 'comment', maxlength: 500, wrap: 'soft', 'onUpdate:modelValue': value => value.trim(), onInput: event => event.preventDefault() };
const typedMultiline: TextareaProps = multiline; h(ShlzTextarea, typedMultiline);
const focusTextarea = (handle: TextareaHandle) => handle.element?.focus(); void focusTextarea;
import {ShlzHistoryTimeline,ShlzHistoryPeriod,ShlzHistoryEntry,type HistoryTimelineProps,type HistoryPeriodProps,type HistoryEntryProps} from '@shlz/vue';
const timeline:HistoryTimelineProps={label:'Dispatch'};
const period:HistoryPeriodProps={label:'Today',periodId:'today'};
const eventProps:HistoryEntryProps={kind:'created',time:'Now',periodId:'today'};
h(ShlzHistoryTimeline,timeline,()=>[h(ShlzHistoryPeriod,period),h(ShlzHistoryEntry,eventProps)]);
// @ts-expect-error unknown event kind
const badEvent:HistoryEntryProps={...eventProps,kind:'unknown'};void badEvent;
// @ts-expect-error visible time is required
const noTime:HistoryEntryProps={kind:'created'};void noTime;
import {ShlzMessageThread,ShlzMessageItem,type MessageThreadProps,type MessageItemProps} from '@shlz/vue';
const thread:MessageThreadProps={label:'Route'};
const message:MessageItemProps={author:'A',time:'Now',direction:'incoming',grouped:true};
h(ShlzMessageThread,thread,()=>h(ShlzMessageItem,message,()=> 'Route'));
// @ts-expect-error direction is closed
const invalidDirection:MessageItemProps={...message,direction:'left'};void invalidDirection;
// @ts-expect-error author is required
const noAuthor:MessageItemProps={time:'Now',direction:'incoming'};void noAuthor;
import {ShlzCommentFeed,ShlzCommentItem,type CommentFeedProps,type CommentItemProps} from '@shlz/vue';
const feed:CommentFeedProps={label:'Ticket'};
const item:CommentItemProps={author:'Ana',time:'Today',emphasis:true};
h(ShlzCommentFeed,feed,()=>h(ShlzCommentItem,item,()=> 'Note'));
// @ts-expect-error a visible time is required
const noTime:CommentItemProps={author:'Ana'};void noTime;
// @ts-expect-error no built-in messages model
const badFeed:CommentFeedProps={label:'Ticket',messages:[]};void badFeed;
import {ShlzPlannerSchedule,type PlannerScheduleEvent,type PlannerScheduleProps} from '@shlz/vue';
const assignments:readonly PlannerScheduleEvent[]=[{id:'one',title:'Repair',time:'09',status:'Booked',day:0,start:0,end:1,lane:0,laneCount:1}];
const schedule:PlannerScheduleProps={label:'Dispatch',days:['Monday'],slots:['09'],events:assignments,selectedId:null,onSelect:(id:string)=>id};
h(ShlzPlannerSchedule,schedule);
// @ts-expect-error selection uses a string ID or null
const badSchedule:PlannerScheduleProps={...schedule,selectedId:1}; void badSchedule;
// @ts-expect-error at most two lanes
const badLane:PlannerScheduleEvent={...assignments[0],laneCount:3}; void badLane;
import { ShlzFileUpload,type FileUploadProps,type FileUploadSelection,type FileUploadEntry } from '@shlz/vue';
const entries: readonly FileUploadEntry[]=[{id:'one',name:'report.pdf'}];
const picker:FileUploadProps={id:'picker',label:'Documents',spriteUrl:'/icons.svg',files:entries,onSelect:({files}:FileUploadSelection)=>files[0].name,onRemove:(id:string)=>id};
h(ShlzFileUpload,picker);
// @ts-expect-error no transport
const badPicker:FileUploadProps={...picker,endpoint:'/upload'}; void badPicker;
// @ts-expect-error stable IDs required
h(ShlzFileUpload,{...picker,files:[{name:'report.pdf'}]});
const fileVisual: FileRowVisual = {kind:'icon',name:'file-pdf',spriteUrl:'/icons.svg'};
const fileActions: readonly FileRowAction[] = [{id:'remove',label:'Remove report.pdf',icon:{name:'trash',spriteUrl:'/icons.svg'}}];
const docBase={name:'a.pdf',href:'/a',visual:'/pdf.svg',meta:'v1'};
const richDoc:DocumentRowProps={...docBase,modified:'Today',action:fileActions[0]};
h(ShlzDocumentRow,{...richDoc,onAction:(id:string,event:MouseEvent)=>[id,event.type]});
h(ShlzDocumentRow,{...docBase,compact:true});
declare const docHandle:DocumentRowHandle;docHandle.primary?.focus();
// @ts-expect-error compact documents omit timestamps
const badDoc:DocumentRowProps={...docBase,compact:true,modified:'Now'};void badDoc;
// @ts-expect-error rich documents require a timestamp
h(ShlzDocumentRow,docBase);
// @ts-expect-error no upload engine
const uploadDoc:DocumentRowProps={...richDoc,progress:10};void uploadDoc;
const fileRow: FileRowProps = {name:'report.pdf',href:'/report.pdf',meta:'PDF · 2.4 MB',visual:fileVisual,actions:fileActions,download:true,id:'attachment',class:'report',style:{maxWidth:'30rem'},'data-component-audit-id':'report-file','aria-describedby':'report-help'};
// @ts-expect-error error owns the invalid state
const invalidFileState: FileRowProps = {name:'report.pdf','aria-invalid':true}; void invalidFileState;
h(ShlzFileRow,{...fileRow,onAction:(id:string,event:MouseEvent)=>[id,event.type]});
declare const fileRowHandle: FileRowHandle;
fileRowHandle.element?.focus(); fileRowHandle.primary?.focus();
// @ts-expect-error name is required
h(ShlzFileRow,{actions:fileActions});
// @ts-expect-error visual kinds cannot carry fields from another branch
const contradictoryFileVisual: FileRowVisual = {kind:'image',src:'/preview.png',name:'file-pdf'}; void contradictoryFileVisual;
// @ts-expect-error actions require an accessible label
const unnamedFileAction: FileRowAction = {id:'remove',icon:{name:'trash',spriteUrl:'/icons.svg'}}; void unnamedFileAction;
// @ts-expect-error upload/progress is not adapter API
const fileEngine: FileRowProps = {name:'report.pdf',progress:10}; void fileEngine;
import { ShlzPagination, type PaginationDirection, type PaginationHandle, type PaginationItem, type PaginationNavigate, type PaginationPageValue, type PaginationProps } from '@shlz/vue';
import { ShlzDatePicker, type DatePickerProps } from '@shlz/vue';
const dates={id:'dates',label:'Start',calendarLabel:'Calendar',endLabel:'End',mode:'range',modelValue:null,'onUpdate:modelValue':value=>{const start:string|undefined=value?.start;void start;}} satisfies DatePickerProps;
h(ShlzDatePicker,dates);
// @ts-expect-error a range is not a single date
const badDates:DatePickerProps={...dates,modelValue:'2026-08-14'};void badDates;
import { ShlzCalendarGrid, type CalendarGridProps, type CalendarGridSlots } from '@shlz/vue';
const gridProps={expandedIds:['row'] as const,onDisclosure: detail => {const kind:'row'|'cell'=detail.kind;void kind;}} satisfies CalendarGridProps;
const gridSlots={default:({isExpanded})=>h('table',{'data-open':isExpanded('row')})} satisfies CalendarGridSlots;
h(ShlzCalendarGrid,gridProps,gridSlots);
// @ts-expect-error stable IDs are strings
const invalidGrid:CalendarGridProps={expandedIds:[1]};void invalidGrid;
import { ShlzTable, type TableHandle, type TableProps, type TableSlots } from '@shlz/vue';
const tableProps = {caption:'Requests', id:'requests', class:['consumer-table'], 'data-probe':'native-table', onClick:()=>undefined} satisfies TableProps;
const tableSlots = {head:()=>h('tr',[h('th',{scope:'col'},'Request')]),default:()=>h('tr',[h('td','One')])} satisfies TableSlots;
h(ShlzTable, tableProps, tableSlots);
const focusTable = (handle: TableHandle) => handle.element?.focus(); void focusTable;
// @ts-expect-error caption is required
h(ShlzTable, {}, tableSlots);
// @ts-expect-error caption is plain text
h(ShlzTable, {caption:h('strong','Requests')}, tableSlots);
// @ts-expect-error role is adapter-owned to retain native table semantics
const roleTable: TableProps = {...tableProps, role:'grid'}; void roleTable;
const paginationValue: PaginationPageValue = 'last'; void paginationValue;
const paginationItems = [{kind:'page',value:1,href:'/results?page=1'},{kind:'ellipsis',key:'tail'},{kind:'page',value:'last',href:'/results?page=last',label:'Last page'}] as const satisfies readonly PaginationItem[];
const paginationProps = {label:'Result pages',spriteUrl:'/icons.svg',current:1,items:paginationItems,previous:{href:null,unavailableLabel:'Previous unavailable'},next:{href:'/results?page=last',label:'Next page'}} satisfies PaginationProps;
const paginationRoot = {...paginationProps, id:'pager', class:['results'], style:{margin:0}, 'data-section':'results'} satisfies PaginationProps;
h(ShlzPagination, paginationRoot);
// @ts-expect-error the nav name is owned by label
const paginationNameOverride: PaginationProps = {...paginationProps, 'aria-label':'Override'}; void paginationNameOverride;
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
import { ShlzSegment, type SegmentProps, type SegmentOption, type SegmentIcon, type SegmentSize, type SegmentHandle } from '@shlz/vue';
import { ShlzTooltip, defineTooltipProps, type TooltipPlacement, type TooltipProps } from '@shlz/vue';
const tooltipLiteral = defineTooltipProps({content:'Hint',openDelay:0,closeDelay:100,offset:8.5});
h(ShlzTooltip, tooltipLiteral, {default:()=>h('button', 'Open')});
// @ts-expect-error negative open delay
defineTooltipProps({content:'Hint',openDelay:-1});
// @ts-expect-error negative close delay
defineTooltipProps({content:'Hint',closeDelay:-1});
// @ts-expect-error negative offset
defineTooltipProps({content:'Hint',offset:-0.5});
declare const runtimeDelay: number;
defineTooltipProps({content:'Hint',openDelay:runtimeDelay});
import { ShlzSwitch, type SwitchProps, type SwitchHandle } from '@shlz/vue';
import { ShlzLink, type LinkProps, type LinkHandle } from '@shlz/vue';
import { ShlzAvatar, type AvatarContent, type AvatarProps } from '@shlz/vue';
import { ShlzTag, type TagProps, type TagVariant } from '@shlz/vue';
import { ShlzTabs, type TabsHandle, type TabsItem, type TabsProps, type TabsVariant } from '@shlz/vue';
const tabItems = [{id:'summary',label:'Summary'},{id:'archive',label:'Archive',disabled:true}] as const satisfies readonly TabsItem[];
const tabVariant: TabsVariant = 'boxed';
const tabs: TabsProps = {items:tabItems,modelValue:'summary',ariaLabel:'Order sections',variant:tabVariant,id:'packed-tabs','data-probe':'types','onUpdate:modelValue': id => id.toUpperCase()};
h(ShlzTabs, tabs, {tab:({item,selected}:{item:TabsItem;selected:boolean}) => item.label+':'+selected,default:({item,selected}:{item:TabsItem;selected:boolean}) => item.id+':'+selected});
const focusTabs = (handle: TabsHandle) => handle.element?.focus(); void focusTabs;
// @ts-expect-error ariaLabel is required
h(ShlzTabs, {items:tabItems,modelValue:'summary'});
// @ts-expect-error variant is a closed union
h(ShlzTabs, {items:tabItems,modelValue:'summary',ariaLabel:'Tabs',variant:'card'});
// @ts-expect-error emitted identities are strings
h(ShlzTabs, {items:tabItems,modelValue:'summary',ariaLabel:'Tabs','onUpdate:modelValue':(id:number)=>id});
// @ts-expect-error every item requires a label
h(ShlzTabs, {items:[{id:'missing-label'}],modelValue:'missing-label',ariaLabel:'Tabs'});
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
import { ShlzBadge, type BadgeProps, type BadgeSize, type BadgeCountTone, type BadgeDotTone } from '@shlz/vue';
void ShlzBadge;
const badgeSizes: BadgeSize[] = ['small', 'medium'];
const badgeCountTones: BadgeCountTone[] = ['blue', 'invert', 'neutral'];
const badgeDotTones: BadgeDotTone[] = ['blue', 'neutral'];
const badges: BadgeProps[] = [
  {content:'1'},
  ...badgeSizes.flatMap(size => badgeCountTones.map(tone => ({kind:'count' as const,content:'128',size,tone}))),
  ...badgeDotTones.map(tone => ({kind:'dot' as const,tone})),
]; void badges;
// @ts-expect-error count content is required
const badgeMissingCount: BadgeProps = {kind:'count'}; void badgeMissingCount;
// @ts-expect-error dot rejects count content
const badgeDotContent: BadgeProps = {kind:'dot',content:'1'}; void badgeDotContent;
// @ts-expect-error dot rejects count size
const badgeDotSize: BadgeProps = {kind:'dot',size:'small'}; void badgeDotSize;
// @ts-expect-error dot rejects count-only invert paint
const badgeDotInvert: BadgeProps = {kind:'dot',tone:'invert'}; void badgeDotInvert;
// @ts-expect-error dot rejects a count label
const badgeDotLabel: BadgeProps = {kind:'dot',label:'Unread'}; void badgeDotLabel;
// @ts-expect-error count rejects unsupported size
const badgeBadSize: BadgeProps = {content:'1',size:'large'}; void badgeBadSize;
// @ts-expect-error count rejects unsupported tone
const badgeBadTone: BadgeProps = {content:'1',tone:'green'}; void badgeBadTone;
import { ShlzPersonTag, type PersonTagProps } from '@shlz/vue';
const person: PersonTagProps = {name:'Anna',avatarSrc:'/user.svg',remove:{label:'Remove Anna',iconSrc:'/close.svg'},onRemove:event=>{const native:MouseEvent=event;void native;}};
h(ShlzPersonTag,person);
type Person = InstanceType<typeof ShlzPersonTag>['$props'];
// @ts-expect-error a command requires a name
const unnamed: Person = {...person,remove:{iconSrc:'/close.svg'}};void unnamed;
// @ts-expect-error no generic Tag variant
const outlined: Person = {...person,variant:'outlined'};void outlined;
// @ts-expect-error no clickable root
const clickable: Person = {...person,onClick:()=>undefined};void clickable;
type Tag = InstanceType<typeof ShlzTag>['$props'];
const tagVariant: TagVariant = 'outlined';
const tag: Tag = { variant: tagVariant, id: 'packed-tag', class: 'consumer', style: 'vertical-align:middle', 'data-probe': 'safe' };
const typedTag: TagProps = tag; h(ShlzTag, typedTag, () => 'По гарантии');
// @ts-expect-error variants are limited to the source-backed pair
const invalidTagVariant: Tag = { variant: 'selected' }; void invalidTagVariant;
// @ts-expect-error Tag does not own interaction actions
const interactiveTag: Tag = { onClick: () => undefined }; void interactiveTag;
// @ts-expect-error generic Tag has no disabled state
const disabledTag: Tag = { disabled: true }; void disabledTag;
// @ts-expect-error generic Tag is text only
const iconTag: Tag = { icon: 'search' }; void iconTag;
// @ts-expect-error generic Tag does not expose removal
const removableTag: Tag = { removable: true }; void removableTag;
// @ts-expect-error generic Tag does not own selection
const modelTag: Tag = { modelValue: true }; void modelTag;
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
type Segment = InstanceType<typeof ShlzSegment>['$props'];
const segmentOptions = [{ value:'month', label:'30 days', icon:{ name:'calendar-interface', spriteUrl:'/icons.svg' } }, { value:'quarter', label:'90 days', disabled:true }] as const satisfies readonly [SegmentOption, ...SegmentOption[]];
const segment: Segment = { label:'Reporting period', name:'period', options:segmentOptions, modelValue:'month', size:'medium', required:true, form:'report-form', 'onUpdate:modelValue': value => value.trim(), onInput:event => event.preventDefault() };
const typedSegment: SegmentProps = segment; h(ShlzSegment, typedSegment);
const segmentIcon: SegmentIcon = segmentOptions[0].icon; void segmentIcon;
const segmentSize: SegmentSize = 'large'; void segmentSize;
const focusSegment = (handle: SegmentHandle) => handle.element?.focus(); void focusSegment;
// @ts-expect-error a non-empty option tuple is required
const emptySegment: Segment = { ...segment, options:[] }; void emptySegment;
// @ts-expect-error only source-backed sizes are supported
const wrongSegmentSize: Segment = { ...segment, size:'extra-large' }; void wrongSegmentSize;
// @ts-expect-error every option requires a value
const missingSegmentValue: Segment = { ...segment, options:[{label:'Missing'}] }; void missingSegmentValue;
// @ts-expect-error every option requires a visible label
const missingSegmentLabel: Segment = { ...segment, options:[{value:'missing'}] }; void missingSegmentLabel;
// @ts-expect-error icons require both a name and sprite URL
const incompleteSegmentIcon: Segment = { ...segment, options:[{value:'month',label:'Month',icon:{name:'calendar-interface'}}] }; void incompleteSegmentIcon;
const tooltipPlacement: TooltipPlacement = 'bottom-start';
const tooltipProps: TooltipProps = { content:'Сохранить изменения', placement:tooltipPlacement, openDelay:400, closeDelay:100, offset:8, multiline:false };
h(ShlzTooltip, tooltipProps, { default: () => h('button', 'Native') });
h(ShlzTooltip, { content:'Сохранить изменения', placement:'bottom-start' }, { default: () => h(ShlzButton, () => 'Сохранить') });
// @ts-expect-error content is required
h(ShlzTooltip, {}, { default: () => h('button', 'Missing content') });
// @ts-expect-error content is plain text
h(ShlzTooltip, { content:h('strong', 'Rich') }, { default: () => h('button', 'Rich content') });
// @ts-expect-error placement is a closed set
h(ShlzTooltip, { content:'Wrong placement', placement:'center' }, { default: () => h('button', 'Wrong placement') });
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
import { ShlzSnackbar, type SnackbarProps } from '@shlz/vue';
const snack:SnackbarProps={open:true,title:'Sent',spriteUrl:'/sprite.svg',number:0,'onUpdate:open':value=>{const closed:false=value;void closed}};
h(ShlzSnackbar,snack);
// @ts-expect-error only source frames are supported
h(ShlzSnackbar,{...snack,number:6});
// @ts-expect-error controlled visibility is required
h(ShlzSnackbar,{title:'Sent',spriteUrl:'/sprite.svg'});
import { ShlzNotification, type NotificationProps } from '@shlz/vue';
const feedback:NotificationProps={title:'Saved',spriteUrl:'/sprite.svg',onClose:event=>event.preventDefault()};
h(ShlzNotification,feedback);
// @ts-expect-error announcement policy is closed
const invalidFeedback:NotificationProps={...feedback,announcement:'polite'};void invalidFeedback;
// @ts-expect-error visible title required
h(ShlzNotification,{spriteUrl:'/sprite.svg'});
type PublicStatus = InstanceType<typeof ShlzStatus>['$props'];
const statusPaint: StatusPaint = 'bright-green';
const status: PublicStatus = { text: 'Выполнено', paint: statusPaint };
const typedStatus: StatusProps = status; h(ShlzStatus, typedStatus);
h(ShlzStatus, { text: 'По умолчанию' });
const statusRef = ref<InstanceType<typeof ShlzStatus> | null>(null);
const statusElement: HTMLSpanElement | null | undefined = statusRef.value?.element; void statusElement;
const inspectStatus = (handle: StatusHandle) => handle.element?.getBoundingClientRect(); void inspectStatus;
// @ts-expect-error Status supports only the closed source-backed paint union.
const unsupportedStatusPaint: PublicStatus = { text: 'Ошибка', paint: 'red' }; void unsupportedStatusPaint;
// @ts-expect-error Status text is required and must be a string.
const numericStatusText: PublicStatus = { text: 42 }; void numericStatusText;
// @ts-expect-error Status text is required.
const missingStatusText: PublicStatus = { paint: 'green' }; void missingStatusText;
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
import { ShlzModal, type ModalHandle, type ModalProps, type ModalSlots } from '@shlz/vue';
const modalProps: ModalProps = { modelValue:true, title:'Review', backdropClose:true, closeLabel:'Close', onClose:value=>value.toUpperCase(), onCancel:event=>event.preventDefault(), 'onUpdate:modelValue': open=>void open };
const modalSlots = {default:({close})=>h('button',{onClick:()=>close('ok')},'OK'), footer:({close})=>h('button',{onClick:()=>close()},'Cancel')} satisfies ModalSlots;
const modalRef = ref<ModalHandle | null>(null);
h(ShlzModal, {...modalProps, ref:modalRef}, modalSlots);
modalRef.value?.dialog?.matches(':modal');
// @ts-expect-error a model is required
h(ShlzModal, {title:'Review'});
// @ts-expect-error an accessible title is required
h(ShlzModal, {modelValue:true});
// @ts-expect-error the raw native open attribute is reserved
const rawOpen: ModalProps = {...modalProps, open:true};
// @ts-expect-error return values are strings
const invalidModal: ModalProps = {...modalProps, onClose:(value:number)=>void value};
void [rawOpen, invalidModal];
import { ShlzDrawer, type DrawerHandle, type DrawerProps, type DrawerSlots } from '@shlz/vue';
const drawerProps: DrawerProps = { modelValue:true, title:'Filters', backdropClose:true, closeLabel:'Close', onClose:value=>value.toUpperCase(), onCancel:event=>event.preventDefault(), 'onUpdate:modelValue': open=>void open };
const drawerSlots = {default:({close})=>h('button',{onClick:()=>close('ok')},'OK'), footer:({close})=>h('button',{onClick:()=>close()},'Cancel')} satisfies DrawerSlots;
const drawerRef = ref<DrawerHandle | null>(null);
h(ShlzDrawer, {...drawerProps, ref:drawerRef}, drawerSlots);
drawerRef.value?.dialog?.matches(':modal');
// @ts-expect-error a model is required
h(ShlzDrawer, {title:'Filters'});
// @ts-expect-error the raw native open attribute is reserved
const rawDrawerOpen: DrawerProps = {...drawerProps, open:true};
// @ts-expect-error native modal semantics are adapter-owned
const rawDrawerModal: DrawerProps = {...drawerProps, 'aria-modal':'false'};
void [rawDrawerOpen, rawDrawerModal];
import { ShlzDropdownMenu, type DropdownMenuHandle, type DropdownMenuProps, type DropdownMenuItem, type DropdownMenuSlots } from '@shlz/vue';
const commands: readonly DropdownMenuItem[] = [{id:'edit',label:'Edit',current:true},{id:'delete',label:'Delete',disabled:true}];
const dropdown: DropdownMenuProps = {label:'Actions',items:commands,onCommand:id=>id.toUpperCase(),class:'orders'};
const dropdownHandle = ref<DropdownMenuHandle | null>(null);
const dropdownSlots = {item:({item})=>h('span',item.label)} satisfies DropdownMenuSlots;
h(ShlzDropdownMenu,{...dropdown,ref:dropdownHandle},dropdownSlots);
dropdownHandle.value?.trigger?.focus(); dropdownHandle.value?.menu?.getAttribute('role');
// @ts-expect-error a named trigger is required
h(ShlzDropdownMenu,{items:commands});
// @ts-expect-error command identities must be strings
h(ShlzDropdownMenu,{label:'Actions',items:[{id:1,label:'Edit'}]});
// @ts-expect-error command payloads are string ids
h(ShlzDropdownMenu,{label:'Actions',items:commands,onCommand:(id:number)=>void id});
import { ShlzPopover, type PopoverHandle, type PopoverPlacement, type PopoverProps, type PopoverSlots, type PopoverTriggerAttrs } from '@shlz/vue';
const placements: PopoverPlacement[] = ['top','top-start','top-end','right','right-start','right-end','bottom','bottom-start','bottom-end','left','left-start','left-end'];
const triggerAttrs: PopoverTriggerAttrs = { class:'shlz-button', 'aria-label':'Actions', onClick:()=>undefined };
const popoverProps: PopoverProps = { modelValue:false, placement:placements[0], offset:0, triggerAttrs, role:'region', 'aria-label':'Actions panel', 'onUpdate:modelValue': expanded=>void expanded };
const popoverHandle = ref<PopoverHandle | null>(null);
const popoverSlots = {trigger:({expanded})=>expanded?'Open':'Closed',default:({close})=>h('button',{onClick:close},'Close')} satisfies PopoverSlots;
h(ShlzPopover, {...popoverProps, ref:popoverHandle}, popoverSlots);
popoverHandle.value?.trigger?.focus(); popoverHandle.value?.panel?.getAttribute('role');
// @ts-expect-error modelValue is required
h(ShlzPopover, {});
// @ts-expect-error modelValue is boolean
h(ShlzPopover, {modelValue:'open'});
// @ts-expect-error placement is the closed twelve-member union
h(ShlzPopover, {modelValue:false,placement:'center'});
const ownedType: PopoverTriggerAttrs = {
  // @ts-expect-error the adapter owns the native button type
  type:'submit',
};
const ownedExpanded: PopoverTriggerAttrs = {
  // @ts-expect-error the adapter owns expanded state
  'aria-expanded':'true',
};
const ownedControls: PopoverTriggerAttrs = {
  // @ts-expect-error the adapter owns association
  'aria-controls':'other-panel',
};
const ownedMarker: PopoverTriggerAttrs = {
  // @ts-expect-error the adapter owns controller marker attributes
  'data-shlz-popover-trigger':'other-panel',
};
void [ownedType, ownedExpanded, ownedControls, ownedMarker];
`,
  );
  run(
    [
      "exec",
      "tsc",
      "--",
      "--noEmit",
      "--strict",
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
import {ShlzBarChart} from '@shlz/vue';
assert.match(await renderToString(h(ShlzBarChart,{data:{categories:[{id:'m',label:'Monday'}],series:[{id:'open',label:'Opened',values:[{categoryId:'m',value:3,displayValue:'3 requests'}]}]},plotLabel:'Requests',legendLabel:'Statuses',tableLabel:'Show data',tableCaption:'Report',categoryLabel:'Day'})),/Monday.*Opened.*3 requests/);
import {ShlzRichTextToolbar} from '@shlz/vue';
assert.match(await renderToString(h(ShlzRichTextToolbar,{label:'Format',spriteUrl:'/icons.svg',groups:[{id:'type',label:'Style',commands:[{id:'b',label:'Bold',icon:'bold-type',pressed:false}]}]})),/<button[^>]*aria-label="Bold" aria-pressed="false"/);
import {ShlzComposer} from '@shlz/vue';
assert.match(await renderToString(h(ShlzComposer,{id:'draft',label:'Draft',modelValue:'<text>'})),/<textarea[^>]*>&lt;text&gt;<\/textarea>/);
import { ShlzDatePicker } from '@shlz/vue';
assert.equal(await renderToString(h(ShlzDatePicker,{id:'dates',mode:'single',modelValue:'2026-08-12',label:'Date',calendarLabel:'Calendar'})),'<div id="dates"></div>');
import { ShlzCalendarGrid, ShlzButton, ShlzCheckbox, ShlzDrawer, ShlzDropdownMenu, ShlzEmptyState, ShlzIcon, ShlzInput, ShlzModal, ShlzPagination, ShlzPopover, ShlzStatus, ShlzTextarea, ShlzDocumentRow, ShlzFileRow, ShlzTable, ShlzTabs } from '@shlz/vue';
import { ShlzSelect } from '@shlz/vue';
const select = await renderToString(h(ShlzSelect,{label:'Route',modelValue:'air',name:'route',options:[{value:'',label:'Choose'},{value:'air',label:'Air'}]}));
assert.match(select,/<input[^>]*name="route"[^>]*value="air"/);
import {ShlzSnackbar,ShlzNotification} from '@shlz/vue';
assert.match(await renderToString(h(ShlzSnackbar,{open:true,title:'Sent',spriteUrl:'/sprite.svg'})),/data-snackbar-number="5"/);
assert.match(await renderToString(h(ShlzNotification,{title:'Saved',spriteUrl:'/sprite.svg'})),/role="status"/);
const fields = () => renderToString(createSSRApp({render: () => ['first','second'].map(id => h(ShlzInput, {id,label:id,modelValue:'a&b',error:'Check', 'aria-describedby':'hint'}))}));
const textareas = () => renderToString(createSSRApp({render: () => ['first','second'].map(id => h(ShlzTextarea, {id,label:id,modelValue:'a&b\nsecond',error:'Check', 'aria-describedby':'hint', maxlength:500}))}));
const tabItems = [{id:'punctuation:/%',label:'Summary & status'},{id:'кириллица',label:'Доставка'},{id:'disabled',label:'Archive',disabled:true}];
const tabs = variant => renderToString(createSSRApp({render:()=>h(ShlzTabs,{items:tabItems,modelValue:'punctuation:/%',ariaLabel:'Order <sections>',variant},{tab:({item})=>h('strong',item.label),default:({item})=>h('p','Panel '+item.label)})}));
for (const variant of ['underline','pill','boxed']) {
  const first = await tabs(variant); const second = await tabs(variant);
  assert.equal(first,second); assert.match(first,/role="tablist"/); assert.match(first,/aria-label="Order &lt;sections&gt;"/);
  assert.equal((first.match(/role="tab"/g)??[]).length,3); assert.equal((first.match(/role="tabpanel"/g)??[]).length,3);
  assert.equal((first.match(/aria-selected="true"/g)??[]).length,1); assert.doesNotMatch(first,/TabsController|data-shlz-tabs/);
}
const invalidTabs = [[[],'none','at least one item'],[[{id:'',label:'Blank id'}],'','nonblank id'],[[{id:'same',label:'One'},{id:'same',label:'Two'}],'same','duplicated'],[[{id:'blank',label:' '}],'blank','nonblank label'],[[{id:'off',label:'Off',disabled:true}],'off','enabled item'],[[{id:'one',label:'One'}],'missing','modelValue']];
for (const [items,modelValue,message] of invalidTabs) await assert.rejects(renderToString(createSSRApp({render:()=>h(ShlzTabs,{items,modelValue,ariaLabel:'Invalid probe'})})), error => error instanceof TypeError && error.message.includes(message));
const pagination = () => renderToString(createSSRApp({render: () => h(ShlzPagination,{label:'Result pages',spriteUrl:'/icons.svg',current:1,items:[{kind:'page',value:1,href:'/results?page=1'},{kind:'ellipsis',key:'tail'},{kind:'page',value:2,href:'/results?page=2'}],previous:{href:null,unavailableLabel:'Previous unavailable'},next:{href:'/results?page=2',label:'Next page'}})}));
const grid = await renderToString(createSSRApp({render:()=>h(ShlzCalendarGrid,{expandedIds:['row']},{default:({isExpanded})=>h('table',{'data-open':String(isExpanded('row'))})})}));
assert.match(grid,/data-shlz-calendar-grid/);assert.match(grid,/<table data-open="true">/);
const table = () => renderToString(createSSRApp({render: () => h(ShlzTable,{caption:'Requests',class:'consumer',role:'grid',innerHTML:'unsafe'},{head:()=>h('tr',[h('th',{scope:'col'},'Request')]),default:()=>h('tr',[h('td','One')])})}));
const tableMarkup = await table();
assert.match(tableMarkup, /class="shlz-table-wrap" tabindex="0" role="region" aria-label="Requests"/);
assert.match(tableMarkup, /<table class="shlz-table consumer"><caption>Requests<\/caption><thead class="shlz-table__head"><tr><th scope="col">Request<\/th><\/tr><\/thead><tbody><tr><td>One<\/td><\/tr><\/tbody><\/table>/);
assert.doesNotMatch(tableMarkup, /role="grid"|unsafe/);
// Early Vue 3.5 SSR sends prop warnings to console instead of warnHandler.
// Capture both channels only during one serial render in this isolated process.
async function propWarnings(render) {
  const warnings = [];
  const app = createSSRApp({render});
  app.config.warnHandler = warning => warnings.push(warning);
  const originalWarn = console.warn;
  try {
    console.warn = (...args) => warnings.push(args.join(' '));
    await renderToString(app);
  } finally {
    console.warn = originalWarn;
  }
  return warnings;
}
const inputWarnings = label => propWarnings(() => h(ShlzInput, {label, modelValue:''}));
assert.deepEqual(await inputWarnings('Name'), []);
for (const label of ['', '   ']) {
  assert.equal(ShlzInput.props.label.validator(label), false);
  assert.match((await inputWarnings(label)).join(' '), /custom validator.*label/);
}
const markup = await fields();
assert.equal(markup, await fields());
const links = [...markup.matchAll(/aria-describedby="hint ([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(links).size, 2);
for (const id of links) assert.ok(markup.includes('id="'+id+'"'));
assert.match(markup, /value="a&amp;b"/);
assert.match(markup, /aria-invalid="true"/);
import { ShlzRadio, ShlzSwitch, ShlzLink, ShlzAvatar, ShlzBadge, ShlzTag, ShlzSegment, ShlzTooltip } from '@shlz/vue';
const renderAvatar = (content,label) => renderToString(createSSRApp({render:()=>h(ShlzAvatar,{content,label,role:'button',tabindex:0})}));
const marker = await renderAvatar({kind:'text',text:'A&B'},' Anna ');
assert.match(marker,/shlz-avatar--32/); assert.match(marker,/aria-label="Anna"/); assert.match(marker,/A&amp;B/);
assert.doesNotMatch(marker,/button|tabindex/);
const portrait = await renderAvatar({kind:'image',src:'/photo.jpg'},'Anna');
assert.match(portrait,/alt="Anna"/); assert.doesNotMatch(portrait,/aria-label/);
const renderBadge = props => renderToString(createSSRApp({render:()=>h(ShlzBadge,{...props,role:'status',tabindex:0,'aria-live':'polite',onClick:()=>{}})}));
const badgeWarnings = props => propWarnings(() => h(ShlzBadge, props));
assert.match((await badgeWarnings({})).join(' '), /custom validator.*kind/);
assert.match((await badgeWarnings({content:'   '})).join(' '), /custom validator.*content/);
assert.deepEqual(await badgeWarnings({kind:'dot'}), []);
for (const conflict of [{content:'7'}, {size:'medium'}, {label:'Unread'}, {tone:'invert'}]) {
  const invalidDot = {kind:'dot', ...conflict};
  assert.match((await badgeWarnings(invalidDot)).join(' '), /custom validator/);
}
const countBadge = await renderBadge({content:'128',size:'medium',tone:'invert',label:' 128 unread '});
assert.match(countBadge,/^<span /); assert.match(countBadge,/shlz-badge--lg/); assert.match(countBadge,/shlz-badge--invert/); assert.match(countBadge,/aria-label="128 unread"/); assert.match(countBadge,/>128<\/span>$/);
assert.doesNotMatch(countBadge,/role=|tabindex=|aria-live|onClick/);
const dotBadge = await renderBadge({kind:'dot',tone:'neutral'});
assert.match(dotBadge,/shlz-badge-dot--neutral/); assert.match(dotBadge,/aria-hidden="true"/); assert.match(dotBadge,/><\/span>$/);
const packedBadgeVariants = ['small','medium'].flatMap(size => ['blue','invert','neutral'].flatMap(tone => ['8','128'].map(content => ({content,size,tone})))).concat([{kind:'dot',tone:'blue'},{kind:'dot',tone:'neutral'}]);
const renderBadgeMatrix = () => renderToString(createSSRApp({render:()=>h('main',packedBadgeVariants.map(props=>h(ShlzBadge,props)))}));
const packedBadgeMarkup = await renderBadgeMatrix();
assert.equal(packedBadgeMarkup,await renderBadgeMatrix());
assert.equal((packedBadgeMarkup.match(/class="shlz-badge(?: |")/g) ?? []).length,12);
assert.equal(
  (packedBadgeMarkup.match(/class="[^"]*\bshlz-badge-dot\b[^"]*"/g) ?? [])
    .length,
  2,
);
const renderTag = (props,label) => renderToString(createSSRApp({render:()=>h(ShlzTag,props,()=>label)}));
const [filledTag,outlinedTag] = await Promise.all([
  renderTag({id:'packed-tag',class:'consumer',style:'vertical-align:middle','data-probe':'safe',role:'button',tabindex:0,onClick:()=>undefined},'Новый заказ'),
  renderTag({variant:'outlined'},'По гарантии'),
]);
assert.match(filledTag,/^<span /); assert.match(filledTag,/class="shlz-tag consumer"/); assert.match(filledTag,/id="packed-tag"/); assert.match(filledTag,/data-probe="safe"/);
assert.doesNotMatch(filledTag,/role=|tabindex=|onclick|onClick/); assert.equal((filledTag.match(/Новый заказ/g) ?? []).length,1);
assert.match(outlinedTag,/class="shlz-tag shlz-tag--outlined"/); assert.equal((outlinedTag.match(/По гарантии/g) ?? []).length,1);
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
const segment = modelValue => renderToString(createSSRApp({render: () => h(ShlzSegment,{label:'Reporting period',name:'period',modelValue,size:'small',required:true,form:'report-form',options:[{value:'month',label:'30 days',icon:{name:'calendar-interface',spriteUrl:'/icons.svg'}},{value:'quarter',label:'90 days',disabled:true}]})}));
const [segmentChosen,segmentEmpty] = await Promise.all([segment('month'),segment(null)]);
assert.match(segmentChosen, /^<fieldset[^>]*shlz-segment--sm/);
assert.equal((segmentChosen.match(/type="radio"/g) ?? []).length, 2);
assert.equal((segmentChosen.match(/checked/g) ?? []).length, 1);
assert.equal((segmentChosen.match(/name="period"/g) ?? []).length, 2);
assert.equal((segmentChosen.match(/required/g) ?? []).length, 2);
assert.equal((segmentChosen.match(/form="report-form"/g) ?? []).length, 3);
assert.match(segmentChosen, /aria-hidden="true"/);
assert.match(segmentChosen, /href="\/icons.svg#shlz-icon-calendar-interface"/);
assert.doesNotMatch(segmentEmpty, /checked/);
const renderTooltip = () => renderToString(createSSRApp({render:()=>h(ShlzTooltip,{content:'A & B',placement:'bottom-start',openDelay:25,closeDelay:10,offset:12,multiline:true},{default:()=>h(ShlzButton,()=> 'Save')})}));
for (const key of ['openDelay','closeDelay','offset']) {
  const warnings = await propWarnings(() => h(ShlzTooltip,{content:'Hint',[key]:-1},{default:()=>h('button','Trigger')}));
  assert.ok(warnings.some(warning => warning.includes('custom validator') && warning.includes(key)));
}
const firstTooltip = await renderTooltip();
const secondTooltip = await renderTooltip();
assert.equal(firstTooltip, secondTooltip);
assert.match(firstTooltip, /data-shlz-tooltip-trigger="shlz-tooltip-/);
assert.match(firstTooltip, /data-shlz-tooltip-placement="bottom-start"/);
assert.match(firstTooltip, /data-shlz-tooltip-open-delay="25"/);
assert.match(firstTooltip, /data-shlz-tooltip-close-delay="10"/);
assert.match(firstTooltip, /data-shlz-tooltip-offset="12"/);
assert.match(firstTooltip, /role="tooltip"/);
assert.match(firstTooltip, /shlz-tooltip--multiline/);
assert.match(firstTooltip, /A &amp; B/);
assert.match(firstTooltip, /shlz-tooltip__arrow/);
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
import {ShlzMessageThread,ShlzMessageItem} from '@shlz/vue';
import {ShlzHistoryTimeline,ShlzHistoryPeriod,ShlzHistoryEntry} from '@shlz/vue';
const historyMarkup=await renderToString(h(ShlzHistoryTimeline,{label:'Dispatch'},()=>[h(ShlzHistoryPeriod,{label:'Today',periodId:'today'}),h(ShlzHistoryEntry,{kind:'created',periodId:'today',time:'Now',datetime:'2026-08-30'},()=>'<dispatch>')]));
assert.match(historyMarkup,/<ol.*Dispatch.*id="today".*Today.*aria-describedby="today".*<article.*&lt;dispatch&gt;.*<time.*>Now/);
const dispatchMarkup=await renderToString(createSSRApp({render:()=>h(ShlzMessageThread,{label:'Route'},()=>h(ShlzMessageItem,{direction:'incoming',author:'Ana',time:'Today',datetime:'2026-08-31T12:15Z'},()=>'<route>'))}));
assert.match(dispatchMarkup,/<ol.*Route.*<li.*incoming.*<article.*Ana.*<time[^>]*datetime="2026-08-31T12:15Z"[^>]*>Today.*&lt;route&gt;/);
import {ShlzCommentFeed,ShlzCommentItem} from '@shlz/vue';
const comments=await renderToString(createSSRApp({render:()=>h(ShlzCommentFeed,{label:'Discussion'},()=>h(ShlzCommentItem,{author:'Ana',time:'Today',datetime:'2026-08-31'},()=>'<note>'))}));
assert.match(comments,/<ol.*Discussion.*<li.*<article.*Ana.*<time[^>]*datetime="2026-08-31"[^>]*>Today.*&lt;note&gt;/);
import { ShlzPlannerSchedule } from '@shlz/vue';
const scheduleHtml=await renderToString(createSSRApp(ShlzPlannerSchedule,{label:'Dispatch',days:['Monday'],slots:['09'],selectedId:'one',events:[{id:'one',title:'Repair',time:'09',status:'Booked',day:0,start:0,end:1,lane:0,laneCount:1}]}));
if(!scheduleHtml.includes('aria-current="true"')||!scheduleHtml.includes('Repair, Monday, 09, Booked')) throw new Error('Missing packed schedule');
import { ShlzFileUpload } from '@shlz/vue';
const uploadHtml=await renderToString(createSSRApp({render:()=>h(ShlzFileUpload,{id:'picker',label:'Files',spriteUrl:'/icons.svg',files:[{id:'one',name:'doc.pdf'}]})}));
assert.match(uploadHtml,/type="file" multiple/);assert.match(uploadHtml,/Remove doc.pdf/);
const documentHtml=await renderToString(createSSRApp({render:()=>h(ShlzDocumentRow,{name:'a.pdf',href:'/a',visual:'/pdf.svg',meta:'v1',modified:'Today'})}));
assert.match(documentHtml,/shlz-document-row__modified">Today/);
const renderFileRow = props => renderToString(createSSRApp({render:()=>h(ShlzFileRow,props)}));
const linkedFile = await renderFileRow({name:'report.pdf',href:'/report.pdf',target:'_blank',rel:'noopener',download:true,meta:'PDF · 2.4 MB',visual:{kind:'icon',name:'file-pdf',spriteUrl:'/icons.svg'},actions:[{id:'remove',label:'Remove report.pdf',icon:{name:'trash',spriteUrl:'/icons.svg'}}],error:'Rejected'});
assert.match(linkedFile,/^<div[^>]*shlz-file-row/); assert.match(linkedFile,/<a[^>]*href="\/report.pdf"[^>]*target="_blank"[^>]*rel="noopener"[^>]*download/);
assert.match(linkedFile,/title="report.pdf"/); assert.match(linkedFile,/aria-invalid="true"/); assert.match(linkedFile,/aria-describedby=/); assert.match(linkedFile,/Rejected/);
assert.equal((linkedFile.match(/type="button"/g) ?? []).length,1); assert.match(linkedFile,/aria-label="Remove report.pdf"/); assert.match(linkedFile,/aria-hidden="true"/);
const readonlyFile = await renderFileRow({name:'notes.txt',href:'   '});
assert.match(readonlyFile,/shlz-file-row__title/); assert.doesNotMatch(readonlyFile,/<a\b|href=|aria-invalid|aria-describedby/);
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
const statusPaints = ['blue','green','bright-green','source-blue','orange','purple','cyan','pink','neutral'];
const statusMarkup = await renderToString(createSSRApp({render:()=>h('main',statusPaints.map(paint=>h(ShlzStatus,{text:paint === 'blue' ? '<По умолчанию>' : paint,...(paint === 'blue' ? {} : {paint}),id:'status-'+paint,class:'packed-consumer',role:'status','aria-live':'polite',tabindex:0,onClick:()=>{},'data-packed':paint})))}));
assert.equal((statusMarkup.match(/class="shlz-status/g) ?? []).length,9);
assert.match(statusMarkup,/&lt;По умолчанию&gt;/);
assert.match(statusMarkup,/class="shlz-status packed-consumer"/);
for (const paint of statusPaints.slice(1)) assert.match(statusMarkup,new RegExp('shlz-status--'+paint));
for (const forwarded of ['id="status-blue"','data-packed="blue"']) assert.match(statusMarkup,new RegExp(forwarded));
for (const filtered of [' role=',' aria-live=',' tabindex=',' onClick=']) assert.doesNotMatch(statusMarkup,new RegExp(filtered));
assert.equal(typeof window, 'undefined'); assert.equal(typeof document, 'undefined');
const render = (label, props={}) => renderToString(createSSRApp({render: () => h(ShlzButton, props, () => label)}));
const [a,b] = await Promise.all([render('First'), render('Second', {variant:'primary',size:'sm',disabled:true,'aria-label':'Save',class:'custom'})]);
assert.match(a, /type="button"/); assert.match(a, />First<\/button>/); assert.ok(!a.includes('Second'));
assert.match(b, /disabled/); assert.match(b, /shlz-button--primary/); assert.match(b, /shlz-button--sm/); assert.match(b, /custom/); assert.match(b, /aria-label="Save"/); assert.ok(!b.includes('First'));
for (const variant of ['fluid','simple','customize','basic']) for (const headingLevel of [2,3,4,5,6]) {
  const html = await renderToString(createSSRApp({render:()=>h(ShlzEmptyState,{variant,headingLevel,'data-native':'forwarded'},{visual:()=>h('svg',{'aria-hidden':'true'}),title:()=> 'No results',description:()=> 'Change filters',actions:()=>h('button',{type:'button'},'Reset')})}));
  assert.match(html,new RegExp('<h'+headingLevel+'[^>]*>No results</h'+headingLevel+'>')); assert.match(html,/data-native="forwarded"/); assert.match(html,/shlz-empty-state__description/); assert.match(html,/shlz-empty-state__actions/);
  if (variant === 'fluid') assert.doesNotMatch(html,/shlz-empty-state--/); else assert.match(html,new RegExp('shlz-empty-state--'+variant));
}
const namedEmpty = await renderToString(createSSRApp({render:()=>h(ShlzEmptyState,{visualLabel:'  Empty archive  '},{visual:()=>h('svg',{'aria-hidden':'true'}),title:()=>[],description:()=>[],actions:()=>[]})}));
assert.match(namedEmpty,/role="img"/); assert.match(namedEmpty,/aria-label="Empty archive"/); assert.doesNotMatch(namedEmpty,/shlz-empty-state__(title|description|actions)/);
const absentEmpty = await renderToString(createSSRApp({render:()=>h(ShlzEmptyState)}));
assert.doesNotMatch(absentEmpty,/shlz-empty-state__(visual|title|description|actions)/);
for (const modelValue of [false,true]) {
  const modal = () => renderToString(createSSRApp({render:()=>h(ShlzModal,{modelValue,title:'Review'}, {default:()=> 'Body'})}));
  const markup = await modal();
  assert.equal(markup,await modal());
  assert.match(markup,/^<dialog /);
  assert.match(markup,/aria-labelledby="shlz-modal-[^"]+-title"/);
  assert.doesNotMatch(markup,/ open|shlz-modal__footer|shlz-modal__close/);
  const drawer = () => renderToString(createSSRApp({render:()=>h(ShlzDrawer,{modelValue,title:'Filters','aria-modal':'false'}, {default:()=> 'Body'})}));
  const drawerMarkup = await drawer();
  assert.equal(drawerMarkup,await drawer());
  assert.match(drawerMarkup,/^<dialog /);
  assert.match(drawerMarkup,/aria-labelledby="shlz-drawer-[^"]+-title"/);
  assert.doesNotMatch(drawerMarkup,/ open|aria-modal|shlz-drawer__footer|shlz-drawer__close/);
  const menu = await renderToString(createSSRApp({render:()=>h(ShlzDropdownMenu,{label:'Actions',items:[{id:'edit',label:'Edit'}],disabled:modelValue})}));
  assert.match(menu,/role="menuitem"/);
  assert.equal(menu.includes(' disabled'),modelValue);
  const popover = await renderToString(createSSRApp({render:()=>h(ShlzPopover,{modelValue,panelId:'ssr-'+modelValue,role:'region'},{trigger:({expanded})=>'Expanded: '+expanded,default:({close})=>h('button',{onClick:close},'Close')})}));
  assert.match(popover,new RegExp('aria-controls="ssr-'+modelValue+'"'));
  assert.match(popover,new RegExp('aria-expanded="'+modelValue+'"'));
  assert.match(popover,new RegExp('id="ssr-'+modelValue+'"'));
  assert.equal(popover.includes(' hidden'),!modelValue);
}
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
}
