import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  type PropType,
} from "vue";
import {
  FileUploadController,
  type FileUploadFilesDetail,
  type FileUploadSource,
} from "@shlz/behaviors/file-upload";
import { iconHref, iconViewBox } from "@shlz/icons";
import { ShlzFileRow } from "./file-row.js";

export interface FileUploadEntry {
  readonly id: string;
  readonly name: string;
}
export interface FileUploadSelection {
  source: FileUploadSource;
  files: readonly File[];
}
export const ShlzFileUpload = defineComponent({
  name: "ShlzFileUpload",
  inheritAttrs: false,
  props: {
    id: { type: String, required: true },
    label: { type: String, required: true },
    spriteUrl: { type: String, required: true },
    files: {
      type: Array as PropType<readonly FileUploadEntry[]>,
      required: true,
    },
    disabled: Boolean,
    error: String,
    removeLabel: {
      type: Function as PropType<(file: FileUploadEntry) => string>,
      default: (file: FileUploadEntry) => `Remove ${file.name}`,
    },
  },
  emits: {
    select: (selection: FileUploadSelection) => selection.files.length > 0,
    remove: (id: string) => typeof id === "string",
  },
  setup(props, { attrs, emit }) {
    const root = ref<HTMLDivElement>();
    let controller: FileUploadController;
    function select(event: Event) {
      const { detail, target } = event as CustomEvent<FileUploadFilesDetail>;
      const { input } = controller;
      if (
        target !== controller.root ||
        detail?.input !== input ||
        input.disabled ||
        !detail.files?.length ||
        (detail.source !== "input" && detail.source !== "drop")
      )
        return;
      const files = Array.from(detail.files);
      if (detail.source === "input") input.value = "";
      emit("select", { source: detail.source, files });
    }
    onMounted(() => {
      controller = new FileUploadController(root.value!);
      controller.root.addEventListener("shlz:file-upload-files", select);
    });
    onBeforeUnmount(() => {
      controller.root.removeEventListener("shlz:file-upload-files", select);
      controller.destroy();
    });
    return () => {
      const error = props.error?.trim() ? props.error : null;
      const invalid = error ? "true" : undefined;
      const errorId = error ? `${props.id}-error` : undefined;
      return h(
        "div",
        {
          ref: root,
          class: "shlz-file-upload",
          "data-shlz-file-upload": "",
          ...Object.fromEntries(
            Object.entries(attrs).filter(
              ([key]) =>
                key.startsWith("data-") &&
                !key.startsWith("data-shlz-") &&
                key !== "data-drag-active",
            ),
          ),
          "aria-invalid": invalid,
        },
        [
          h("input", {
            class: "shlz-file-upload__input",
            id: props.id,
            type: "file",
            multiple: true,
            disabled: props.disabled,
            "aria-invalid": invalid,
            "aria-describedby": errorId,
          }),
          h(
            "label",
            {
              class: "shlz-file-upload__surface",
              for: props.id,
              "aria-disabled": props.disabled ? "true" : undefined,
            },
            [
              h(
                "svg",
                {
                  class: "shlz-icon shlz-file-upload__icon",
                  viewBox: iconViewBox("cloud-upload"),
                  "aria-hidden": "true",
                  focusable: "false",
                },
                [h("use", { href: iconHref(props.spriteUrl, "cloud-upload") })],
              ),
              h(
                "span",
                { class: "shlz-file-upload__instructions" },
                props.label,
              ),
            ],
          ),
          error
            ? h("p", { id: errorId, class: "shlz-file-upload__error" }, error)
            : null,
          props.files.length
            ? h(
                "div",
                { class: "shlz-file-upload__files" },
                props.files.map((file) =>
                  h(ShlzFileRow, {
                    key: file.id,
                    name: file.name,
                    actions: [
                      {
                        id: "remove",
                        label: props.removeLabel(file),
                        icon: { name: "trash", spriteUrl: props.spriteUrl },
                        disabled: props.disabled,
                      },
                    ],
                    onAction: () => {
                      if (!props.disabled) emit("remove", file.id);
                    },
                  }),
                ),
              )
            : null,
        ],
      );
    };
  },
});
export type FileUploadProps = InstanceType<typeof ShlzFileUpload>["$props"];
