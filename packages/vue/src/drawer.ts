import { DrawerController } from "@shlz/behaviors";
import type { VNodeProps } from "vue";
import {
  defineDialogComponent,
  type DialogHandle,
  type DialogProps,
  type DialogSlots,
} from "./internal/dialog-component.js";

export type DrawerProps = DialogProps;
export interface DrawerHandle extends DialogHandle {}
export interface DrawerSlots extends DialogSlots {}

const DrawerImplementation = defineDialogComponent({
  name: "ShlzDrawer",
  prefix: "drawer",
  Controller: DrawerController,
});

type DrawerInstance = Omit<
  InstanceType<typeof DrawerImplementation>,
  "$props"
> & {
  $props: DrawerProps & VNodeProps;
  $slots: DrawerSlots;
} & DrawerHandle;

export const ShlzDrawer = DrawerImplementation as typeof DrawerImplementation &
  (new () => DrawerInstance);
