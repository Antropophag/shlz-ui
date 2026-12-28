import {
  defineComponent,
  h,
  ref,
  type HTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";
import { iconHref, iconViewBox } from "@shlz/icons";
import type { FileRowAction } from "./file-row.js";

export type DocumentRowProps = Pick<
  HTMLAttributes,
  "id" | "class" | "style"
> & {
  [attribute: `data-${string}`]: string | number | boolean | undefined;
  name: string;
  href: string;
  visual: string;
  meta: string;
  action?: FileRowAction;
} & (
    { compact?: false; modified: string } | { compact: true; modified?: never }
  );
export interface DocumentRowHandle {
  readonly element: HTMLDivElement | null;
  readonly primary: HTMLAnchorElement | null;
}
const DocumentRowImplementation = defineComponent({
  name: "ShlzDocumentRow",
  inheritAttrs: false,
  props: {
    name: { type: String, required: true },
    href: { type: String, required: true },
    visual: { type: String, required: true },
    meta: { type: String, required: true },
    compact: Boolean,
    modified: String,
    action: Object as PropType<FileRowAction>,
  },
  emits: {
    action: (id: string, event: MouseEvent) =>
      typeof id === "string" && event instanceof MouseEvent,
  },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLDivElement | null>(null);
    const primary = ref<HTMLAnchorElement | null>(null);
    expose({ element, primary });
    return () => {
      const root = Object.fromEntries(
        Object.entries(attrs).filter(
          ([key]) => key === "style" || key === "id" || key.startsWith("data-"),
        ),
      );
      const { action } = props;
      return h(
        "div",
        {
          ...root,
          ref: element,
          class: [
            "shlz-document-row",
            "shlz-document-row--accessible",
            props.compact && "shlz-document-row--compact",
            attrs.class,
          ],
        },
        [
          h(
            "span",
            { class: "shlz-document-row__visual", "aria-hidden": "true" },
            [h("img", { src: props.visual, alt: "" })],
          ),
          h("span", { class: "shlz-document-row__content" }, [
            h(
              "a",
              {
                ref: primary,
                class: "shlz-document-row__title",
                href: props.href,
                title: props.name,
              },
              props.name,
            ),
            h("span", { class: "shlz-document-row__meta" }, props.meta),
            props.compact
              ? null
              : h(
                  "span",
                  { class: "shlz-document-row__modified" },
                  props.modified,
                ),
          ]),
          action?.label.trim()
            ? h("span", { class: "shlz-document-row__actions" }, [
                h(
                  "button",
                  {
                    class: "shlz-document-row__action",
                    type: "button",
                    disabled: action.disabled,
                    "aria-label": action.label,
                    onClick: (event: MouseEvent) =>
                      emit("action", action.id, event),
                  },
                  [
                    h(
                      "svg",
                      {
                        class: "shlz-icon",
                        viewBox: iconViewBox(action.icon.name),
                        focusable: "false",
                        "aria-hidden": "true",
                      },
                      [
                        h("use", {
                          href: iconHref(
                            action.icon.spriteUrl,
                            action.icon.name,
                          ),
                        }),
                      ],
                    ),
                  ],
                ),
              ])
            : null,
        ],
      );
    };
  },
});
export const ShlzDocumentRow =
  DocumentRowImplementation as unknown as new () => Omit<
    InstanceType<typeof DocumentRowImplementation>,
    "$props"
  > & {
    $props: DocumentRowProps &
      VNodeProps & { onAction?: (id: string, event: MouseEvent) => void };
  } & DocumentRowHandle;
