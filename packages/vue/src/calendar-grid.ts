import {
  CalendarGridController,
  type CalendarGridDisclosureDetail,
} from "@shlz/behaviors/calendar-grid";
import {
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  type PropType,
  type SlotsType,
  type VNodeChild,
} from "vue";

export type { CalendarGridDisclosureDetail };
export interface CalendarGridSlots {
  default: (scope: { isExpanded: (id: string) => boolean }) => VNodeChild;
}

export const ShlzCalendarGrid = defineComponent({
  name: "ShlzCalendarGrid",
  inheritAttrs: false,
  props: {
    expandedIds: { type: Array as PropType<readonly string[]>, required: true },
  },
  emits: {
    disclosure: (detail: CalendarGridDisclosureDetail) => Boolean(detail),
  },
  slots: Object as SlotsType<CalendarGridSlots>,
  setup(props, { attrs, emit, slots }) {
    const root = ref<HTMLElement | null>(null);
    const isExpanded = (id: string) => props.expandedIds.includes(id);
    let controller: CalendarGridController | undefined;
    onMounted(() => {
      controller = new CalendarGridController(root.value!);
    });
    onBeforeUnmount(() => controller?.destroy());
    async function request(event: CustomEvent<CalendarGridDisclosureDetail>) {
      if (event.target !== root.value) return;
      const { id } = event.detail;
      emit("disclosure", event.detail);
      // Rejection may skip rendering. Controller setters would publish a second request.
      await nextTick();
      if (!root.value) return;
      const escaped = CSS.escape(id);
      const button = root.value.querySelector(
        `button[data-shlz-calendar-grid-disclosure][aria-controls="${escaped}"]`,
      );
      const target = root.value.querySelector<HTMLElement>(`#${escaped}`);
      if (!button || !target) return;
      const expanded = isExpanded(id);
      button.setAttribute("aria-expanded", String(expanded));
      target.hidden = !expanded;
    }
    return () =>
      h(
        "div",
        {
          ...attrs,
          ref: root,
          class: ["shlz-calendar-grid", attrs.class],
          "data-shlz-calendar-grid": "",
          "on:shlz:calendar-grid-disclosure": request,
        },
        slots.default({ isExpanded }) ?? [],
      );
  },
});
export type CalendarGridProps = InstanceType<typeof ShlzCalendarGrid>["$props"];
