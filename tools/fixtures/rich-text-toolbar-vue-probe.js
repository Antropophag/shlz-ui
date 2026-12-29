import { createSSRApp, h, reactive, ref } from "vue";
import { ShlzRichTextToolbar } from "@shlz/vue";
export function createToolbar() {
  const mounted = ref(true),
    locked = ref(true),
    events = [];
  const command = reactive({
    id: "emphasis",
    icon: "bold-type",
    label: "Bold",
    pressed: true,
  });
  const app = createSSRApp({
    render: () =>
      !mounted.value
        ? null
        : h(ShlzRichTextToolbar, {
            label: "Formatting",
            spriteUrl: "/packages/icons/dist/sprite.svg",
            "data-component-audit-id": "rich-text-toolbar-vue-probe",
            disabled: locked.value,
            onCommand: (id) => events.push(id),
            groups: [
              {
                id: "type",
                label: "Style",
                commands: [command],
              },
            ],
          }),
  });
  return { app, mounted, locked, command, events };
}
