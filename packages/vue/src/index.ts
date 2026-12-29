import {
  defineComponent,
  h,
  ref,
  type ButtonHTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

import { iconHref, iconViewBox, type IconName } from "@shlz/icons";

export {
  ShlzCheckbox,
  type CheckboxProps,
  type CheckboxHandle,
} from "./checkbox.js";
export { ShlzAvatar, type AvatarContent, type AvatarProps } from "./avatar.js";
export {
  ShlzBadge,
  type BadgeProps,
  type BadgeSize,
  type BadgeCountTone,
  type BadgeDotTone,
} from "./badge.js";
export {
  ShlzTabs,
  type TabsHandle,
  type TabsItem,
  type TabsProps,
  type TabsVariant,
} from "./tabs.js";
export {
  ShlzDrawer,
  type DrawerHandle,
  type DrawerProps,
  type DrawerSlots,
} from "./drawer.js";
export {
  ShlzModal,
  type ModalHandle,
  type ModalProps,
  type ModalSlots,
} from "./modal.js";
export { ShlzLink, type LinkProps, type LinkHandle } from "./link.js";
export {
  ShlzStatus,
  type StatusHandle,
  type StatusPaint,
  type StatusProps,
} from "./status.js";
export { ShlzTag, type TagProps, type TagVariant } from "./tag.js";
export { ShlzSwitch, type SwitchProps, type SwitchHandle } from "./switch.js";
export { ShlzRadio, type RadioProps, type RadioHandle } from "./radio.js";
export {
  ShlzSegment,
  type SegmentProps,
  type SegmentOption,
  type SegmentIcon,
  type SegmentSize,
  type SegmentHandle,
} from "./segment.js";
export {
  ShlzTooltip,
  defineTooltipProps,
  type TooltipPlacement,
  type TooltipProps,
} from "./tooltip.js";
export { ShlzInput, type InputProps, type InputHandle } from "./input.js";
export {
  ShlzSelect,
  type SelectHandle,
  type SelectOption,
  type SelectProps,
} from "./select.js";
export {
  ShlzTextarea,
  type TextareaProps,
  type TextareaHandle,
} from "./textarea.js";
export {
  ShlzDropdownMenu,
  type DropdownMenuHandle,
  type DropdownMenuItem,
  type DropdownMenuProps,
  type DropdownMenuSlots,
} from "./dropdown-menu.js";
export {
  ShlzEmptyState,
  type EmptyStateHandle,
  type EmptyStateHeadingLevel,
  type EmptyStateProps,
  type EmptyStateSlots,
  type EmptyStateVariant,
} from "./empty-state.js";
export {
  ShlzFileRow,
  type FileRowAction,
  type FileRowHandle,
  type FileRowProps,
  type FileRowVisual,
} from "./file-row.js";
export {
  ShlzPagination,
  type PaginationDirection,
  type PaginationHandle,
  type PaginationItem,
  type PaginationNavigate,
  type PaginationPageValue,
  type PaginationProps,
} from "./pagination.js";
export {
  ShlzPopover,
  type PopoverHandle,
  type PopoverPlacement,
  type PopoverProps,
  type PopoverSlots,
  type PopoverTriggerAttrs,
} from "./popover.js";
export {
  ShlzTable,
  type TableHandle,
  type TableProps,
  type TableSlots,
} from "./table.js";

export const ShlzIcon = defineComponent({
  name: "ShlzIcon",
  inheritAttrs: false,
  props: {
    name: { type: String as PropType<IconName>, required: true },
    spriteUrl: { type: String, required: true },
    label: String,
  },
  setup(props, { attrs }) {
    return () => {
      const label = props.label?.trim();
      const dataAttrs = Object.fromEntries(
        Object.entries(attrs).filter(([key]) => key.startsWith("data-")),
      );
      return h(
        "svg",
        {
          ...dataAttrs,
          id: attrs.id,
          class: ["shlz-icon", attrs.class],
          style: attrs.style,
          viewBox: iconViewBox(props.name),
          focusable: "false",
          ...(label
            ? { role: "img", "aria-label": label }
            : { "aria-hidden": "true" }),
        },
        [h("use", { href: iconHref(props.spriteUrl, props.name) })],
      );
    };
  },
});

export type ButtonVariant = "neutral" | "primary" | "text";
export type ButtonSize = "md" | "sm" | "xs";
export type ButtonProps = Omit<ButtonHTMLAttributes, "type" | "disabled"> & {
  variant?: ButtonVariant;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
} & (
    | { iconOnly?: false; size?: ButtonSize }
    | { iconOnly: true; size?: Exclude<ButtonSize, "xs"> }
  );
type RuntimeButtonProps = Omit<ButtonProps, "iconOnly" | "size"> & {
  iconOnly?: boolean;
  size?: ButtonSize;
};

export interface ButtonHandle {
  readonly element: HTMLButtonElement | null;
}

/** Native SHLZ Button. Load @shlz/styles/shlz.css in the consuming application. */
const ButtonImplementation = defineComponent(
  (props: RuntimeButtonProps, { slots, expose }) => {
    const element = ref<HTMLButtonElement | null>(null);
    expose({ element });
    return () => {
      const requestedSize = props.size;
      const iconOnly = props.iconOnly;
      const size = iconOnly && requestedSize === "xs" ? "sm" : requestedSize;
      return h(
        "button",
        {
          ref: element,
          type: props.type,
          disabled: props.disabled,
          class: [
            "shlz-button",
            props.variant !== "neutral" && `shlz-button--${props.variant}`,
            size !== "md" && `shlz-button--${size}`,
            props.iconOnly && "shlz-button--icon",
          ],
        },
        slots.default?.(),
      );
    };
  },
  {
    name: "ShlzButton",
    // Only adapter-owned props are consumed; native attrs/listeners fall through.
    props: {
      variant: { type: String as PropType<ButtonVariant>, default: "neutral" },
      size: { type: String as PropType<ButtonSize>, default: "md" },
      iconOnly: { type: Boolean, default: false },
      type: {
        type: String as PropType<"button" | "submit" | "reset">,
        default: "button",
      },
      disabled: { type: Boolean, default: false },
    },
  },
);

// Runtime inputs can bypass TypeScript; expose the stricter supported contract
// and the tested native handle without retaining a permissive constructor.
export const ShlzButton = ButtonImplementation as unknown as {
  new (): Omit<InstanceType<typeof ButtonImplementation>, "$props"> & {
    $props: ButtonProps & VNodeProps;
  } & ButtonHandle;
};

export { ShlzNotification, type NotificationProps } from "./notification.js";

export { ShlzSnackbar, type SnackbarProps } from "./snackbar.js";
export { ShlzPersonTag, type PersonTagProps } from "./person-tag.js";
export {
  ShlzDocumentRow,
  type DocumentRowProps,
  type DocumentRowHandle,
} from "./document-row.js";
export {
  ShlzCalendarGrid,
  type CalendarGridDisclosureDetail,
  type CalendarGridSlots,
  type CalendarGridProps,
} from "./calendar-grid.js";

export { ShlzDatePicker, type DatePickerProps } from "./date-picker.js";

export {
  ShlzFileUpload,
  type FileUploadEntry,
  type FileUploadProps,
  type FileUploadSelection,
} from "./file-upload.js";

export {
  ShlzPlannerSchedule,
  type PlannerScheduleEvent,
  type PlannerScheduleProps,
} from "./planner-schedule.js";
export {
  ShlzCommentFeed,
  ShlzCommentItem,
  type CommentFeedProps,
  type CommentItemProps,
} from "./comment-feed.js";
export {
  ShlzMessageThread,
  ShlzMessageItem,
  type MessageThreadProps,
  type MessageItemProps,
} from "./message-thread.js";

export {
  ShlzHistoryTimeline,
  ShlzHistoryPeriod,
  ShlzHistoryEntry,
  type HistoryTimelineProps,
  type HistoryPeriodProps,
  type HistoryEntryProps,
} from "./history-timeline.js";

export {
  ShlzComposer,
  type ComposerProps,
  type ComposerState,
} from "./composer.js";

export {
  ShlzRichTextToolbar,
  type RichTextToolbarCommand,
  type RichTextToolbarGroup,
  type RichTextToolbarProps,
} from "./rich-text-toolbar.js";
export {
  ShlzBarChart,
  type BarChartProps,
  type BarChartData,
} from "./bar-chart.js";
