import { createSSRApp } from "vue";
import { ShlzSelect } from "@shlz/vue";

export function createFilter(rootId) {
  const app = createSSRApp(ShlzSelect, {
    label: `Status (${rootId})`,
    modelValue: "new",
    options: [
      { value: "", label: "All" },
      { value: "new", label: "New" },
    ],
  });
  app.config.idPrefix = rootId;
  return app;
}
