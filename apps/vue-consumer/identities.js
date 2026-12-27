import { h, ref } from "vue";
import { ShlzAvatar } from "@shlz/vue";

const portrait = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64"><rect width="96" height="64" fill="#dfe2f0"/><circle cx="48" cy="22" r="13" fill="#253d98"/><circle cx="48" cy="65" r="24" fill="#425ba6"/></svg>')}`;
const variants = [
  { kind: "text", text: "АП" },
  { kind: "image", src: portrait },
  { kind: "icon", src: "/packages/icons/dist/icons/user-1.svg" },
];

export const ProfileIdentities = {
  setup(_props, { expose }) {
    const profile = ref({ content: variants[0] });
    expose({
      update: (next) => {
        profile.value = next;
      },
    });
    return () =>
      h(
        "section",
        {
          "aria-label": "Получатель",
          style: { display: "grid", gap: "0.5rem", paddingBlockEnd: "0.5rem" },
        },
        [
          h(
            "div",
            {
              id: "recipient",
              style: { display: "flex", alignItems: "center", gap: "0.5rem" },
            },
            [
              h(ShlzAvatar, {
                ...profile.value,
                "data-component-audit-id": "vue-avatar-profile",
              }),
              h(
                "span",
                { style: { overflowWrap: "anywhere" } },
                "Анна Александровна Петрова-Соколова",
              ),
            ],
          ),
          h(
            "div",
            {
              id: "avatar-matrix",
              style: {
                display: "grid",
                gridTemplateColumns: "repeat(4,max-content)",
                alignItems: "center",
                gap: "0.5rem",
              },
            },
            variants.flatMap((content) =>
              [24, 32, 40, 64].map((size) =>
                h(ShlzAvatar, {
                  content,
                  size,
                  label: `Образец ${content.kind} ${size}`,
                  "data-component-audit-id": `vue-avatar-${content.kind}-${size}`,
                }),
              ),
            ),
          ),
        ],
      );
  },
};
