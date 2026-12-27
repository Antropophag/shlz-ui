import { iconHref, iconViewBox, type IconName } from "@shlz/icons";
import {
  defineComponent,
  h,
  mergeProps,
  ref,
  type HTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

export type SegmentSize = "small" | "medium" | "large";

export interface SegmentIcon {
  name: IconName;
  spriteUrl: string;
}

export interface SegmentOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: SegmentIcon;
}

type FieldsetHTMLAttributes = HTMLAttributes &
  Partial<Record<`data-${string}`, string | number | boolean | undefined>> &
  Partial<Record<`aria-${string}`, string | number | boolean | undefined>> & {
    disabled?: boolean;
    form?: string;
    name?: string;
  };

export type SegmentProps = Omit<
  FieldsetHTMLAttributes,
  "disabled" | "form" | "name" | "onInput" | "onChange"
> & {
  label: string;
  name: string;
  options: readonly [SegmentOption, ...SegmentOption[]];
  modelValue: string | null;
  size?: SegmentSize;
  disabled?: boolean;
  required?: boolean;
  form?: string;
  "onUpdate:modelValue"?: (value: string) => void;
  onInput?: (event: Event) => void;
  onChange?: (event: Event) => void;
};

export interface SegmentHandle {
  readonly element: HTMLFieldSetElement | null;
}

const isNonblank = (value: string) => value.trim().length > 0;
const validOptions = (options: readonly SegmentOption[]) => {
  if (options.length === 0) return false;
  const values = new Set<string>();
  return options.every((option) => {
    if (
      !isNonblank(option.value) ||
      !isNonblank(option.label) ||
      values.has(option.value)
    )
      return false;
    values.add(option.value);
    return (
      option.icon === undefined ||
      (isNonblank(option.icon.name) && isNonblank(option.icon.spriteUrl))
    );
  });
};

const nonblank = {
  type: String,
  required: true,
  validator: isNonblank,
} as const;

const SegmentImplementation = defineComponent({
  name: "ShlzSegment",
  inheritAttrs: false,
  props: {
    label: nonblank,
    name: nonblank,
    options: {
      type: Array as unknown as PropType<
        readonly [SegmentOption, ...SegmentOption[]]
      >,
      required: true,
      validator: validOptions,
    },
    modelValue: { type: [String, null], required: true },
    size: {
      type: String as PropType<SegmentSize>,
      default: "medium",
      validator: (value: string) =>
        ["small", "medium", "large"].includes(value),
    },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    form: String,
  },
  emits: { "update:modelValue": (value: string) => typeof value === "string" },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLFieldSetElement | null>(null);
    expose({ element });

    return () => {
      const { class: className, style, ...native } = attrs;
      const sizeClass =
        props.size === "small"
          ? "shlz-segment--sm"
          : props.size === "large"
            ? "shlz-segment--lg"
            : undefined;

      return h(
        "fieldset",
        mergeProps(native, {
          ref: element,
          class: ["shlz-segment", sizeClass, className],
          style,
          disabled: props.disabled,
          form: props.form,
        }),
        [
          h("legend", { class: "shlz-visually-hidden" }, props.label),
          ...props.options.map((option) =>
            h("label", { key: option.value, class: "shlz-segment__option" }, [
              h("input", {
                class: "shlz-segment__input",
                type: "radio",
                name: props.name,
                value: option.value,
                checked: props.modelValue === option.value,
                disabled: option.disabled,
                required: props.required,
                form: props.form,
                onChange: (event: Event) => {
                  if ((event.currentTarget as HTMLInputElement).checked)
                    emit("update:modelValue", option.value);
                },
              }),
              h("span", { class: "shlz-segment__label" }, [
                option.icon &&
                  h(
                    "svg",
                    {
                      class: "shlz-segment__icon",
                      viewBox: iconViewBox(option.icon.name),
                      "aria-hidden": "true",
                      focusable: "false",
                    },
                    [
                      h("use", {
                        href: iconHref(option.icon.spriteUrl, option.icon.name),
                      }),
                    ],
                  ),
                option.label,
              ]),
            ]),
          ),
        ],
      );
    };
  },
});

export const ShlzSegment = SegmentImplementation as unknown as new () => Omit<
  InstanceType<typeof SegmentImplementation>,
  "$props"
> & { $props: SegmentProps & VNodeProps } & SegmentHandle;
