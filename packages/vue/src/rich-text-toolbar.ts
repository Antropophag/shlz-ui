import { defineComponent, h, type PropType } from "vue";
import { iconHref, iconViewBox, type IconName } from "@shlz/icons";

export interface RichTextToolbarCommand {
  id: string;
  label: string;
  icon: IconName;
  pressed?: boolean;
  disabled?: boolean;
}
export interface RichTextToolbarGroup {
  id: string;
  label: string;
  commands: readonly RichTextToolbarCommand[];
}
const base = "shlz-rich-text-toolbar";
export const ShlzRichTextToolbar = defineComponent({
  name: "ShlzRichTextToolbar",
  props: {
    label: {
      type: String,
      required: true,
      validator: (label: string) => !!label.trim(),
    },
    spriteUrl: { type: String, required: true },
    groups: {
      type: Array as PropType<readonly RichTextToolbarGroup[]>,
      required: true,
    },
    disabled: Boolean,
  },
  emits: { command: (id: string) => typeof id === "string" },
  setup(props, { emit }) {
    function button(command: RichTextToolbarCommand) {
      return h(
        "button",
        {
          key: command.id,
          class: `${base}__button`,
          type: "button",
          "aria-label": command.label,
          "aria-pressed":
            typeof command.pressed === "boolean" ? command.pressed : undefined,
          disabled: props.disabled || command.disabled,
          onClick: () => {
            if (!props.disabled && !command.disabled)
              emit("command", command.id);
          },
        },
        [
          h(
            "svg",
            {
              class: `shlz-icon ${base}__icon`,
              viewBox: iconViewBox(command.icon),
              "aria-hidden": "true",
            },
            [h("use", { href: iconHref(props.spriteUrl, command.icon) })],
          ),
        ],
      );
    }
    return () =>
      h(
        "div",
        {
          class: base,
          role: "toolbar",
          "aria-label": props.label,
          "aria-disabled": props.disabled || undefined,
        },
        props.groups.map((group) =>
          h(
            "div",
            {
              key: group.id,
              class: `${base}__group`,
              role: "group",
              "aria-label": group.label,
            },
            group.commands.map(button),
          ),
        ),
      );
  },
});
export type RichTextToolbarProps = InstanceType<
  typeof ShlzRichTextToolbar
>["$props"];
