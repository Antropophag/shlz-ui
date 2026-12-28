import { defineComponent, h, nextTick, ref } from "vue";
import { ShlzPopover } from "@shlz/vue";

const placements = [
  "top",
  "top-start",
  "top-end",
  "right",
  "right-start",
  "right-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
];

const surface = (title, body, close, fluid = false) => [
  h("div", { class: "shlz-popover__header" }, title),
  h(
    "div",
    {
      class: ["shlz-popover__body", fluid && "shlz-popover__body--fluid"],
    },
    [
      h("span", body),
      h(
        "button",
        {
          type: "button",
          class: "shlz-button shlz-button--sm",
          "data-vue-popover-done": "",
          onClick: close,
        },
        "Готово",
      ),
    ],
  ),
];

export const PopoverExperience = defineComponent({
  name: "PopoverExperience",
  props: { initiallyOpen: Boolean },
  setup(props, { expose }) {
    const bookingOpen = ref(props.initiallyOpen);
    const bookingDisabled = ref(false);
    const booking = ref(null);
    const placement = ref("bottom-start");
    const offset = ref(8);
    const note = ref("Заказ готов к выдаче");
    const acceptRequests = ref(true);
    const mounted = ref(true);
    const lifecycleOpen = ref(false);
    const edgeOpen = ref(false);
    const matrixOpen = Object.fromEntries(
      placements.map((preferred) => [preferred, ref(false)]),
    );
    const edits = [];

    const updateBooking = (next) => {
      edits.push(next);
      if (acceptRequests.value) bookingOpen.value = next;
    };

    expose({
      read: () => ({
        open: bookingOpen.value,
        edits: [...edits],
        mounted: mounted.value,
        lifecycleOpen: lifecycleOpen.value,
      }),
      setOpen: (next) => {
        bookingOpen.value = next;
      },
      setAcceptRequests: (next) => {
        acceptRequests.value = next;
      },
      setPlacement: (next, nextOffset = offset.value) => {
        placement.value = next;
        offset.value = nextOffset;
      },
      setDisabled: (next) => {
        bookingDisabled.value = next;
      },
      setNote: (next) => {
        note.value = next;
      },
      setMatrixOpen: (next) => {
        for (const preferred of placements) {
          matrixOpen[preferred].value = next.includes(preferred);
        }
      },
      focus: () => booking.value?.trigger?.focus(),
      toggleMount: async () => {
        if (mounted.value) lifecycleOpen.value = false;
        mounted.value = !mounted.value;
        await nextTick();
      },
    });

    const popover = ({
      id,
      auditId,
      label,
      open,
      update,
      preferred = "bottom",
      triggerStyle,
      content = "Панель остаётся в пределах viewport.",
      fluid = false,
      reference,
      disabled = false,
    }) =>
      h(
        ShlzPopover,
        {
          ref: reference,
          panelId: reference && props.initiallyOpen ? undefined : id,
          "data-current-note": reference ? note.value : undefined,
          modelValue: open,
          placement: preferred,
          offset: reference ? offset.value : 8,
          disabled,
          role: "region",
          "aria-label": `${label}: содержимое`,
          "data-component-audit-id": auditId,
          triggerAttrs: {
            class: "shlz-button",
            style: triggerStyle,
            "aria-label": reference ? label : undefined,
            "data-note": reference ? note.value : undefined,
          },
          "onUpdate:modelValue": update,
        },
        {
          trigger: ({ expanded }) => `${label}${expanded ? " (открыто)" : ""}`,
          default: ({ close }) => surface(label, content, close, fluid),
        },
      );

    return () =>
      h("section", { id: "vue-popover-experience" }, [
        h("h2", "Vue Popover"),
        h("p", { id: "booking-summary" }, note.value),
        popover({
          id: "booking-popover",
          auditId: "vue-popover-booking-consumer",
          label: "Действия с заказом",
          open: bookingOpen.value,
          update: updateBooking,
          preferred: placement.value,
          content: note.value,
          fluid: true,
          reference: booking,
          disabled: bookingDisabled.value,
        }),
        h(
          "div",
          {
            id: "vue-popover-placement-matrix",
            style:
              "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:280px 24px;margin:280px 0",
          },
          placements.map((preferred) => {
            return popover({
              id: `vue-popover-${preferred}`,
              auditId: `vue-popover-placement-${preferred}`,
              label: preferred,
              open: matrixOpen[preferred].value,
              update: (next) => {
                matrixOpen[preferred].value = next;
              },
              preferred,
            });
          }),
        ),
        h(
          "div",
          {
            id: "vue-popover-edge-scroll",
            style:
              "inline-size:280px;max-inline-size:100%;block-size:180px;overflow:auto;margin-inline-start:auto",
          },
          [
            h("div", { style: "inline-size:520px;padding:120px 0 0 440px" }, [
              popover({
                id: "vue-popover-edge",
                auditId: "vue-popover-edge-stress",
                label: "Край и прокрутка",
                open: edgeOpen.value,
                update: (next) => {
                  edgeOpen.value = next;
                },
                preferred: "bottom-end",
                content:
                  "Очень длинное интерактивное содержимое проверяет перенос, изменение размера и следование за прокручиваемым якорем.",
                fluid: true,
              }),
            ]),
          ],
        ),
        mounted.value &&
          popover({
            id: "vue-popover-lifecycle",
            auditId: "vue-popover-lifecycle-fixture",
            label: "Условный Popover",
            open: lifecycleOpen.value,
            update: (next) => {
              lifecycleOpen.value = next;
            },
            content: "Контроллер освобождается при unmount.",
          }),
      ]);
  },
});
