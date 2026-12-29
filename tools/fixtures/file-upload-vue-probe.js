import { ShlzFileUpload } from "@shlz/vue";
import { createSSRApp, h, reactive } from "vue";
export function createUpload(files) {
  const state = reactive({ files, disabled: false });
  const selections = [];
  const removals = [];
  const pickerValues = [];
  const app = createSSRApp({
    render: () =>
      h(ShlzFileUpload, {
        id: "documents",
        label: "Documents",
        spriteUrl: "/packages/icons/dist/sprite.svg",
        "data-component-audit-id": "file-upload-vue-probe",
        ...state,
        onSelect: (detail) => {
          pickerValues.push(document.getElementById("documents").value);
          selections.push(detail);
        },
        onRemove: (id) => removals.push(id),
      }),
  });
  return { app, state, selections, pickerValues, removals };
}
