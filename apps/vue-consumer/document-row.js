import { h, ref } from "vue";
import { ShlzDocumentRow } from "@shlz/vue";
const documentProps = {
  name: "Annual report.pdf",
  href: "#annual-report",
  visual: "/packages/icons/dist/file-types/file-pdf-default.svg",
  meta: "Version 2 · 17 KB",
};
const action = {
  id: "pin",
  label: "Pin annual report",
  icon: { name: "star", spriteUrl: "/packages/icons/dist/sprite.svg" },
};
export const DocumentList = {
  setup(_props, { expose }) {
    const row = ref(null);
    const pinned = ref(false);
    const events = ref([]);
    const compact = ref(false);
    expose({ row, events, compact });
    return () =>
      h("section", { class: "shlz-document-list", "aria-label": "Reports" }, [
        h(ShlzDocumentRow, {
          ...documentProps,
          ref: row,
          "data-component-audit-id": "vue-document-row-consumer",
          meta: pinned.value
            ? `Pinned · ${documentProps.meta}`
            : documentProps.meta,
          ...(compact.value
            ? { compact: true }
            : { modified: "15.07.2026, 13:57" }),
          action: pinned.value
            ? { ...action, id: "unpin", label: "Unpin annual report" }
            : action,
          onAction: (id, event) => {
            events.value.push([id, event.type]);
            pinned.value = id === "pin";
          },
        }),
        h(ShlzDocumentRow, {
          ...documentProps,
          "data-component-audit-id": "vue-document-row-stress",
          style: { width: "240px", maxWidth: "100%" },
          compact: true,
          href: "#archive",
          name: "Годовой_отчёт_и_дополнительные_материалы_2026.pdf",
          action: { ...action, disabled: true, label: "Pin archive" },
        }),
        h(ShlzDocumentRow, {
          ...documentProps,
          "data-component-audit-id": "vue-document-row-compact",
          compact: true,
          href: "#notes",
          name: "Notes.pdf",
        }),
      ]);
  },
};
