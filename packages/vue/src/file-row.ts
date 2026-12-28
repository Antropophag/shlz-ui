import {
  defineComponent,
  h,
  ref,
  useId,
  type AriaAttributes,
  type HTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

import { iconHref, iconViewBox, type IconName } from "@shlz/icons";

export type FileRowVisual =
  | { kind: "image"; src: string }
  | { kind: "icon"; name: IconName; spriteUrl: string };

export interface FileRowAction {
  id: string;
  label: string;
  icon: { name: IconName; spriteUrl: string };
  disabled?: boolean;
}

export interface FileRowProps
  extends
    Pick<HTMLAttributes, "id" | "class" | "style">,
    Omit<AriaAttributes, "aria-invalid"> {
  [attribute: `data-${string}`]: string | number | boolean | undefined;
  name: string;
  href?: string | null;
  meta?: string;
  visual?: FileRowVisual;
  actions?: readonly FileRowAction[];
  target?: string;
  rel?: string;
  download?: string | boolean;
  error?: string;
}

export interface FileRowHandle {
  readonly element: HTMLDivElement | null;
  readonly primary: HTMLAnchorElement | HTMLSpanElement | null;
}

function decorativeIcon(name: IconName, spriteUrl: string) {
  return h(
    "svg",
    {
      class: "shlz-icon",
      viewBox: iconViewBox(name),
      focusable: "false",
      "aria-hidden": "true",
    },
    [h("use", { href: iconHref(spriteUrl, name) })],
  );
}

const FileRowImplementation = defineComponent({
  name: "ShlzFileRow",
  inheritAttrs: false,
  props: {
    name: { type: String, required: true },
    href: { type: [String, null], default: null },
    meta: String,
    visual: Object as PropType<FileRowVisual>,
    actions: {
      type: Array as PropType<readonly FileRowAction[]>,
      default: () => [],
    },
    target: String,
    rel: String,
    download: [String, Boolean] as PropType<string | boolean>,
    error: String,
  },
  emits: {
    action: (id: string, event: MouseEvent) =>
      typeof id === "string" && event instanceof MouseEvent,
  },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLDivElement | null>(null);
    const primary = ref<HTMLAnchorElement | HTMLSpanElement | null>(null);
    const errorId = `${useId()}-message`;
    expose({ element, primary });

    return () => {
      const href = props.href?.trim() ? props.href : null;
      const error = props.error?.trim() ? props.error : null;
      const rootAttributes = Object.fromEntries(
        Object.entries(attrs).filter(
          ([key]) =>
            ["id", "style"].includes(key) ||
            key.startsWith("data-") ||
            key.startsWith("aria-"),
        ),
      );
      const primaryAttributes = {
        ref: primary,
        class: href ? "shlz-file-row__primary" : "shlz-file-row__title",
        title: props.name,
        "aria-invalid": error ? "true" : undefined,
        "aria-describedby": error ? errorId : undefined,
      };

      let visual = null;
      if (props.visual) {
        const asset =
          props.visual.kind === "image"
            ? h("img", { src: props.visual.src, alt: "" })
            : decorativeIcon(props.visual.name, props.visual.spriteUrl);
        visual = h(
          "span",
          { class: "shlz-file-row__visual", "aria-hidden": "true" },
          [asset],
        );
      }
      const filename = href
        ? h(
            "a",
            {
              ...primaryAttributes,
              href: props.href,
              target: props.target,
              rel: props.rel,
              download: props.download === false ? undefined : props.download,
            },
            props.name,
          )
        : h("span", primaryAttributes, props.name);
      const actions = props.actions.length
        ? h(
            "span",
            { class: "shlz-file-row__actions" },
            props.actions.map((action) =>
              h(
                "button",
                {
                  key: action.id,
                  class: "shlz-file-row__action",
                  type: "button",
                  disabled: action.disabled,
                  "aria-label": action.label,
                  onClick: (event: MouseEvent) =>
                    emit("action", action.id, event),
                },
                [decorativeIcon(action.icon.name, action.icon.spriteUrl)],
              ),
            ),
          )
        : null;

      return h(
        "div",
        {
          ...rootAttributes,
          ref: element,
          class: ["shlz-file-row", attrs.class],
          "aria-invalid": error ? "true" : undefined,
        },
        [
          visual,
          h("span", { class: "shlz-file-row__content" }, [
            filename,
            props.meta
              ? h("span", { class: "shlz-file-row__meta" }, props.meta)
              : null,
          ]),
          actions,
          error
            ? h(
                "span",
                { id: errorId, class: "shlz-file-row__message" },
                props.error,
              )
            : null,
        ],
      );
    };
  },
});

export const ShlzFileRow = FileRowImplementation as unknown as new () => Omit<
  InstanceType<typeof FileRowImplementation>,
  "$props"
> & {
  $props: FileRowProps &
    VNodeProps & {
      onAction?: (id: string, event: MouseEvent) => void;
    };
} & FileRowHandle;
