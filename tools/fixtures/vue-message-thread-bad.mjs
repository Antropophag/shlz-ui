import { h } from "vue";
export const ShlzMessageThread = (_, { slots }) => h("ol", slots.default());
// Regression: accepts impossible dates.
export const ShlzMessageItem = ({ author, datetime, time }, { slots }) =>
  h(
    "li",
    h("article", [
      author,
      h("time", { class: "shlz-message-thread__time", datetime }, time),
      slots.default(),
    ]),
  );
