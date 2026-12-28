import { h, ref } from "vue";
import { ShlzFileRow } from "@shlz/vue";

const spriteUrl = "/packages/icons/dist/sprite.svg";
const image = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="38" height="38"><rect width="38" height="38" rx="8" fill="#dfe2f0"/><path d="M11 8h11l5 5v17H11z" fill="#fff"/><path d="M22 8v6h6" fill="none" stroke="#253d98" stroke-width="2"/></svg>')}`;

const removeAction = {
  id: "remove",
  label: "Remove attachment",
  icon: { name: "trash", spriteUrl },
};
const downloadAction = {
  id: "download",
  label: "Download attachment",
  icon: { name: "download", spriteUrl },
};

export const FileRowConsumer = {
  setup(_props, { expose }) {
    const row = ref(null);
    const mounted = ref(true);
    const commands = ref([]);
    const attachment = ref({
      name: "Quarterly report.pdf",
      href: "/files/quarterly-report.pdf",
      meta: "PDF · 2.4 MB",
      visual: { kind: "icon", name: "file-pdf", spriteUrl },
      actions: [downloadAction, { ...removeAction, disabled: true }],
      error: "",
    });
    expose({
      update: (next) => Object.assign(attachment.value, next),
      toggle: () => {
        mounted.value = !mounted.value;
      },
      read: () => ({
        commands: commands.value,
        element: row.value?.element ?? null,
        primary: row.value?.primary ?? null,
      }),
    });
    return () =>
      h(
        "section",
        {
          id: "file-row-consumer",
          "aria-label": "Application attachment flow",
          style: { display: "grid", gap: "16px", maxWidth: "360px" },
        },
        [
          mounted.value &&
            h(ShlzFileRow, {
              ...attachment.value,
              ref: row,
              id: "reactive-file-row",
              "data-component-audit-id": "vue-file-row-consumer",
              onAction: (id, event) => {
                commands.value.push([id, event.type]);
                if (id === "remove") attachment.value.href = null;
              },
            }),
          h(
            "div",
            { id: "file-row-matrix", style: { display: "grid", gap: "8px" } },
            [
              h(ShlzFileRow, {
                name: "Read-only notes.txt",
                meta: "TXT",
                visual: { kind: "image", src: image },
                "data-component-audit-id": "vue-file-row-readonly",
              }),
              h(ShlzFileRow, {
                name: "No visual or metadata",
                href: "/files/plain",
                actions: [downloadAction, removeAction],
                "data-component-audit-id": "vue-file-row-actions",
              }),
              h(ShlzFileRow, {
                name: "ОченьДлинноеНеразрывноеИмяФайлаДляПроверкиЭллипсисаИСохраненияДействий.pdf",
                href: "/files/long",
                meta: "PDF · 128 MB",
                visual: { kind: "icon", name: "file-pdf", spriteUrl },
                actions: [downloadAction, removeAction],
                error: "File cannot be attached",
                style: { width: "220px" },
                "data-component-audit-id": "vue-file-row-stress",
              }),
            ],
          ),
        ],
      );
  },
};
