import { h } from "vue";
// Regression: a document filename is text instead of a native link.
export const ShlzDocumentRow = ({ name }) => h("span", name);
