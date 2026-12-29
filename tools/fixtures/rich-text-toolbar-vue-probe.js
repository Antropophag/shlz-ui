import { createSSRApp, h, ref } from "vue";
import { ShlzRichTextToolbar } from "@shlz/vue";
export function createToolbar() {
  const locked = ref(true),
    events = [];
  const app = createSSRApp({
    render: () =>
      h(ShlzRichTextToolbar, {
        label: "Formatting",
        spriteUrl: "/packages/icons/dist/sprite.svg",
        "data-component-audit-id": "rich-text-toolbar-vue-probe",
        disabled: locked.value,
        onCommand: (id) => events.push(id),
        groups: [
          {
            id: "type",
            label: "Style",
            commands: [
              {
                id: "emphasis",
                icon: "bold-type",
                label: "Bold",
                pressed: true,
              },
            ],
          },
        ],
      }),
  });
  return { app, locked, events };
}
