import { h } from "vue";
// Regression oracle: paint must never determine announcement urgency.
export const ShlzNotification = ({ paint, title }) =>
  h(
    "div",
    {
      class: `shlz-notification--${paint}`,
      role: paint === "danger" ? "alert" : "status",
    },
    title,
  );
