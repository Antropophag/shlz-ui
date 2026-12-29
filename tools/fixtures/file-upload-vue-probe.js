import { FileUploadController } from "@shlz/behaviors/file-upload";
import {
  createSSRApp,
  h,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from "vue";

// Private contract probe: parent records commands but deliberately rejects them.
const surface = {
  props: ["files", "disabled"],
  emits: ["select", "remove"],
  setup(props, { emit }) {
    const root = ref(null);
    let controller;
    function select({ target, detail }) {
      const { input } = controller;
      if (
        target !== root.value ||
        detail.input !== input ||
        input.disabled ||
        !detail.files.length
      )
        return;
      const snapshot = Array.from(detail.files);
      if (detail.source === "input") input.value = "";
      emit("select", { source: detail.source, files: snapshot });
    }
    onMounted(() => {
      controller = new FileUploadController(root.value);
      root.value.addEventListener("shlz:file-upload-files", select);
    });
    onBeforeUnmount(() => {
      root.value.removeEventListener("shlz:file-upload-files", select);
      controller.destroy();
    });
    return () =>
      h(
        "div",
        {
          ref: root,
          "data-shlz-file-upload": "",
          "data-component-audit-id": "file-upload-vue-probe",
        },
        [
          h("input", {
            type: "file",
            multiple: true,
            id: "documents",
            disabled: props.disabled,
          }),
          h("label", { for: "documents" }, "Documents"),
          ...props.files.map(({ id, name }) =>
            h(
              "button",
              {
                key: id,
                type: "button",
                disabled: props.disabled,
                onClick: () => emit("remove", id),
              },
              `Remove ${name}`,
            ),
          ),
        ],
      );
  },
};

export function createUpload(files) {
  const state = reactive({ files, disabled: false });
  const selections = [];
  const removals = [];
  const app = createSSRApp({
    render: () =>
      h(surface, {
        ...state,
        onSelect: (detail) => selections.push(detail),
        onRemove: (id) => removals.push(id),
      }),
  });
  return { app, state, selections, removals };
}
