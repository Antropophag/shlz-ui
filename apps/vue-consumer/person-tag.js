import { h, ref, nextTick } from "vue";
import { ShlzPersonTag } from "@shlz/vue";
const avatarSrc = "/packages/icons/dist/icons/user.svg";
const iconSrc = "/packages/icons/dist/icons/close-remove.svg";
export const Recipients = {
  setup(_, { expose }) {
    const recipient = ref({ name: "Анна Петрова", avatarSrc });
    const count = ref(0);
    const restore = ref(null);
    const included = ref(true);
    expose({
      update: (value) => {
        recipient.value = value;
      },
    });
    function remove(event) {
      if (!(event instanceof globalThis.MouseEvent)) return;
      count.value++;
      included.value = false;
      nextTick(() => restore.value.focus());
    }
    return () =>
      h("section", { class: "shlz-cluster", "aria-label": "Получатели" }, [
        h(ShlzPersonTag, {
          name: "Иван Сидоров",
          avatarSrc,
          "data-component-audit-id": "vue-person-tag-static",
        }),
        included.value
          ? h(ShlzPersonTag, {
              ...recipient.value,
              remove: { label: `Удалить: ${recipient.value.name}`, iconSrc },
              onRemove: remove,
              "data-component-audit-id": "vue-person-tag-recipient",
            })
          : h(
              "button",
              {
                type: "button",
                ref: restore,
                onClick: () => {
                  included.value = true;
                },
              },
              "Вернуть получателя",
            ),
        h("output", `Удалений: ${count.value}`),
        h("div", { style: "max-width:160px" }, [
          h(ShlzPersonTag, {
            name: "Екатерина Константинопольская-Смирнова",
            avatarSrc,
            remove: {
              label: "Удалить: Екатерина Константинопольская-Смирнова",
              iconSrc,
              disabled: true,
            },
            onRemove: remove,
            "data-component-audit-id": "vue-person-tag-stress",
          }),
        ]),
      ]);
  },
};
