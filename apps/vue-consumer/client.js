import "@shlz/styles/shlz.css";
import "@fontsource/golos-text/400.css";
import { createConsumer } from "./app.js";

window.serverFields = [...document.querySelectorAll("input")].map((node) => ({
  node,
  label: node.getAttribute("aria-labelledby"),
  description: node.getAttribute("aria-describedby"),
}));
window.serverTextareas = [...document.querySelectorAll("textarea")].map(
  (node) => ({
    node,
    label: node.getAttribute("aria-labelledby"),
    description: node.getAttribute("aria-describedby"),
  }),
);
window.serverIcons = [...document.querySelectorAll("svg.shlz-icon")];
window.serverButton = document.querySelector("#reactive-button");
const app = createConsumer(
  new globalThis.URL(window.location.href).searchParams.has("iconSizeProbe"),
);
const consumer = app.mount("#app");
window.setButtonPresentation = consumer.setPresentation;
window.setIconProps = consumer.setIconProps;
window.draftForm = {
  set: consumer.setDraft,
  configure: consumer.setDraftProps,
  focus: consumer.focusDraft,
  read: consumer.readDraft,
};
window.commentForm = {
  set: consumer.setComment,
  configure: consumer.setCommentProps,
  focus: consumer.focusComment,
  read: consumer.readComment,
};
window.consumerHydrated = true;
