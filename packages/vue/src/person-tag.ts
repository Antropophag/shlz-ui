import { defineComponent, h, type PropType, type VNodeProps } from "vue";
import type { TagProps } from "./tag.js";

type RemoveCommand = { label: string; iconSrc: string; disabled?: boolean };
export type PersonTagProps = Omit<TagProps, "variant"> & {
  name: string;
  avatarSrc: string;
  remove?: RemoveCommand;
  onRemove?: (event: MouseEvent) => void;
};
const PersonTagImplementation = defineComponent({
  name: "ShlzPersonTag",
  inheritAttrs: false,
  props: {
    name: { type: String, required: true },
    avatarSrc: { type: String, required: true },
    remove: Object as PropType<RemoveCommand>,
  },
  emits: { remove: (_event: MouseEvent) => true },
  setup(props, { attrs, emit }) {
    return () => {
      const action = props.remove;
      const root = Object.fromEntries(
        Object.entries(attrs).filter(
          ([key]) => ["id", "style"].includes(key) || key.startsWith("data-"),
        ),
      );
      return h(
        "span",
        { ...root, class: ["shlz-tag shlz-person-tag", attrs.class] },
        [
          h("img", {
            class: "shlz-tag__avatar",
            src: props.avatarSrc,
            alt: "",
          }),
          h("span", { class: "shlz-person-tag__label" }, props.name),
          action?.label?.trim() && action.iconSrc?.trim()
            ? h(
                "button",
                {
                  class: "shlz-tag__remove",
                  type: "button",
                  "aria-label": action.label,
                  disabled: action.disabled,
                  onClick: (event: MouseEvent) => {
                    if (!action.disabled) emit("remove", event);
                  },
                },
                [
                  h("img", {
                    class: "shlz-tag__icon",
                    src: action.iconSrc,
                    alt: "",
                  }),
                ],
              )
            : null,
        ],
      );
    };
  },
});
export const ShlzPersonTag =
  PersonTagImplementation as unknown as new () => Omit<
    InstanceType<typeof PersonTagImplementation>,
    "$props"
  > & { $props: PersonTagProps & VNodeProps };
