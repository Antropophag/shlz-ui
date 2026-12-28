import { ModalController } from "@shlz/behaviors";
import type { VNodeProps } from "vue";
import {
  defineDialogComponent,
  type DialogHandle,
  type DialogProps,
  type DialogSlots,
} from "./internal/dialog-component.js";

export type ModalProps = DialogProps;
export interface ModalHandle extends DialogHandle {}
export interface ModalSlots extends DialogSlots {}

const ModalImplementation = defineDialogComponent({
  name: "ShlzModal",
  prefix: "modal",
  Controller: ModalController,
});

type ModalInstance = Omit<
  InstanceType<typeof ModalImplementation>,
  "$props"
> & {
  $props: ModalProps & VNodeProps;
  $slots: ModalSlots;
} & ModalHandle;

export const ShlzModal = ModalImplementation as typeof ModalImplementation &
  (new () => ModalInstance);
