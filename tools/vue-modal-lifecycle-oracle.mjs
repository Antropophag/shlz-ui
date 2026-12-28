import { runDialogLifecycleOracle } from "./vue-dialog-lifecycle-oracle.mjs";

await runDialogLifecycleOracle({
  componentName: "ShlzModal",
  defaultEntry: "packages/vue/dist/modal.js",
  identity: "modal-reconcile",
});
