import { SelectController } from "@shlz/behaviors/select";
import {
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onBeforeUpdate,
  onMounted,
  onUpdated,
  ref,
  useId,
  type HTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

type SelectRootAttributes = {
  class?: HTMLAttributes["class"];
  style?: HTMLAttributes["style"];
  [attribute: `data-${string}`]: unknown;
};

export type SelectProps = SelectRootAttributes & {
  label: string;
  modelValue: string;
  options: readonly SelectOption[];
  error?: string;
  size?: "large" | "medium";
  name?: string;
  form?: string;
  disabled?: boolean;
  required?: boolean;
  "onUpdate:modelValue"?: (value: string) => void;
};

export interface SelectHandle {
  readonly trigger: HTMLButtonElement | null;
  readonly input: HTMLInputElement | null;
}

function validateSelect(label: string, options: readonly SelectOption[]) {
  if (!label.trim())
    throw new TypeError("ShlzSelect requires a nonblank label.");
  if (options.length === 0)
    throw new TypeError("ShlzSelect requires at least one option.");
  if (options.filter((option) => option.value === "").length !== 1)
    throw new TypeError(
      "ShlzSelect requires exactly one explicit empty option.",
    );
  const values = new Set<string>();
  for (const option of options) {
    if (values.has(option.value) || !option.label.trim())
      throw new TypeError(
        "Select options require unique string values and nonblank labels.",
      );
    values.add(option.value);
  }
}

const SelectImplementation = defineComponent({
  name: "ShlzSelect",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    modelValue: { type: String, required: true },
    options: {
      type: Array as PropType<readonly SelectOption[]>,
      required: true,
    },
    error: String,
    size: { type: String as PropType<SelectProps["size"]>, default: "large" },
    name: String,
    form: String,
    disabled: Boolean,
    required: Boolean,
  },
  emits: { "update:modelValue": (value: string) => typeof value === "string" },
  setup(props, { attrs, emit, expose }) {
    const root = ref<HTMLElement | null>(null);
    const trigger = ref<HTMLButtonElement | null>(null);
    const input = ref<HTMLInputElement | null>(null);
    expose({ trigger, input });
    const id = useId();
    const labelId = `${id}-label`;
    const valueId = `${id}-value`;
    const listboxId = `${id}-options`;
    const errorId = `${id}-error`;
    let controller: SelectController | undefined;

    const projectedValue = () =>
      props.options.some((option) => option.value === props.modelValue)
        ? props.modelValue
        : "";
    const reconcile = () => controller?.setValue(projectedValue());
    let restoreExpanded = false;
    let restoreFocusedValue: string | undefined;

    const createController = () => {
      controller = new SelectController(root.value!);
      reconcile();
      if (!restoreExpanded) return;
      controller.open(true);
      if (restoreFocusedValue !== undefined) {
        const option = Array.from(
          root.value!.querySelectorAll<HTMLElement>("[role='option']"),
        ).find(
          (candidate) =>
            candidate.dataset.value === restoreFocusedValue &&
            candidate.getAttribute("aria-disabled") !== "true",
        );
        option?.focus();
      }
      restoreExpanded = false;
      restoreFocusedValue = undefined;
    };

    onMounted(createController);
    onBeforeUpdate(() => {
      restoreExpanded = controller?.expanded ?? false;
      const active = root.value?.ownerDocument.activeElement;
      restoreFocusedValue =
        active instanceof HTMLElement &&
        root.value?.contains(active) &&
        active.matches("[role='option']")
          ? active.dataset.value
          : undefined;
      controller?.destroy();
      controller = undefined;
    });
    onUpdated(createController);
    onBeforeUnmount(() => {
      controller?.destroy();
      controller = undefined;
    });

    return () => {
      validateSelect(props.label, props.options);
      const className = attrs.class;
      const style = attrs.style;
      const rootAttrs = Object.fromEntries(
        Object.entries(attrs).filter(([name]) => name.startsWith("data-")),
      );
      const error = props.error?.trim();
      const selected = props.options.find(
        (option) => option.value === projectedValue(),
      );
      return h(
        "div",
        {
          ...rootAttrs,
          ref: root,
          class: [
            "shlz-field shlz-field--select shlz-select-root",
            props.size === "medium" && "shlz-field--medium",
            className,
          ],
          style,
          "data-shlz-select": "",
        },
        [
          h("span", { class: "shlz-field__label", id: labelId }, props.label),
          h(
            "button",
            {
              ref: trigger,
              class: [
                "shlz-field__control shlz-select__trigger",
                selected?.value && "shlz-select__trigger--selected",
              ],
              type: "button",
              role: "combobox",
              disabled: props.disabled,
              "aria-haspopup": "listbox",
              "aria-expanded": "false",
              "aria-controls": listboxId,
              "aria-labelledby": `${labelId} ${valueId}`,
              "aria-invalid": error ? "true" : undefined,
              "aria-describedby": error ? errorId : undefined,
              "aria-required": props.required ? "true" : undefined,
            },
            [
              h(
                "span",
                {
                  id: valueId,
                  "data-shlz-select-value": "",
                  "data-placeholder": props.options.find(
                    (option) => option.value === "",
                  )?.label,
                },
                selected?.label ?? "",
              ),
              h(
                "svg",
                {
                  class: "shlz-select__chevron",
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true",
                },
                [h("path", { d: "M5 8.5 12 15.5 19 8.5" })],
              ),
            ],
          ),
          h(
            "div",
            {
              class: "shlz-select__listbox",
              id: listboxId,
              role: "listbox",
              "aria-labelledby": labelId,
              hidden: true,
            },
            props.options.map((option) =>
              h(
                "button",
                {
                  key: option.value,
                  class: "shlz-select__option",
                  type: "button",
                  role: "option",
                  tabindex: -1,
                  "aria-selected":
                    option.value === projectedValue() ? "true" : "false",
                  "aria-disabled": option.disabled ? "true" : undefined,
                  "data-value": option.value,
                },
                option.label,
              ),
            ),
          ),
          h("input", {
            ref: input,
            type: "hidden",
            name: props.name,
            form: props.form,
            value: projectedValue(),
            disabled: props.disabled,
            onChange(event: Event) {
              emit(
                "update:modelValue",
                (event.target as HTMLInputElement).value,
              );
              void nextTick(reconcile);
            },
          }),
          error &&
            h("span", { class: "shlz-field__secondary" }, [
              h("span", { class: "shlz-field__message", id: errorId }, error),
            ]),
        ],
      );
    };
  },
});

export const ShlzSelect = SelectImplementation as unknown as new () => Omit<
  InstanceType<typeof SelectImplementation>,
  "$props"
> & { $props: SelectProps & VNodeProps } & SelectHandle;
