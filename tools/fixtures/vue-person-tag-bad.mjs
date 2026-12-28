import { h } from "vue";
// Deliberate regression: the portrait repeats the visible identity.
export const ShlzPersonTag = ({ name, avatarSrc }) =>
  h("span", { class: "shlz-tag shlz-person-tag" }, [
    h("img", { class: "shlz-tag__avatar", src: avatarSrc, alt: name }),
    h("span", { class: "shlz-person-tag__label" }, name),
  ]);
