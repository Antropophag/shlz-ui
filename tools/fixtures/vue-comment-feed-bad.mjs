import { h } from "vue";
export const ShlzCommentFeed = (_, { slots }) => h("ol", slots.default());
// Regression: loses the consumer's body.
export const ShlzCommentItem = () => h("li", h("article"));
