import { runDialogLifecycleOracle } from "./vue-dialog-lifecycle-oracle.mjs";

await runDialogLifecycleOracle({
  componentName: "ShlzDrawer",
  defaultEntry: "packages/vue/dist/drawer.js",
  identity: "drawer-reconcile",
});
