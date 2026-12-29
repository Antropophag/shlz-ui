import { h, shallowRef } from "vue";
import { ShlzFileUpload } from "@shlz/vue";

export const DeliveryAttachments = {
  setup() {
    const attachments = shallowRef([]);
    let nextId = 0;
    return () =>
      h("section", { "aria-label": "Delivery attachments" }, [
        h(ShlzFileUpload, {
          id: "delivery-attachments",
          "data-component-audit-id": "file-upload-vue-delivery",
          label: "Нажмите или перетащите файл в эту область",
          spriteUrl: "/packages/icons/dist/sprite.svg",
          files: attachments.value,
          removeLabel: ({ name }) => `Удалить ${name}`,
          onSelect: ({ files }) => {
            attachments.value = [
              ...attachments.value,
              ...files.map((file) => ({
                id: String(++nextId),
                name: file.name,
                file,
              })),
            ];
          },
          onRemove: (id) => {
            attachments.value = attachments.value.filter(
              (entry) => entry.id !== id,
            );
          },
        }),
        h(
          "output",
          { "aria-live": "polite" },
          `Размер вложений: ${attachments.value.reduce((sum, { file }) => sum + file.size, 0)} Б`,
        ),
      ]);
  },
};
