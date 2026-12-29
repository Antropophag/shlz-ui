import { Workload } from "./workload.js";
import { DispatchNote } from "./dispatch-note.js";
import { DispatchReply } from "./dispatch-reply.js";
import { DispatchHistory } from "./history-timeline.js";
import { DispatchThread } from "./message-thread.js";
import { TicketDiscussion } from "./comment-feed.js";
import { DeliveryDate } from "./delivery-date.js";
import { CalendarGridConsumer } from "./calendar-grid.js";
import { DeliveryReview } from "./delivery-review.js";
import { RequestForm } from "./request-form.js";
import { Recipients } from "./person-tag.js";
import { SendFeedback } from "./send-feedback.js";
import { SaveFeedback } from "./save-feedback.js";
import { createSSRApp, defineComponent, h, ref } from "vue";
import { ProfileIdentities } from "./identities.js";
import { BadgeExamples } from "./badge.js";
import { FormNavigation } from "./navigation.js";
import { RequestStatus } from "./status.js";
import { NotificationSettings } from "./notifications.js";
import { DeliveryPreferences } from "./delivery.js";
import { TagExamples } from "./tag.js";
import { EmptyStateExamples } from "./empty-state.js";
import { DocumentList } from "./document-row.js";
import { Dispatcher } from "./planner-schedule.js";
import { DeliveryAttachments } from "./file-upload.js";
import { FileRowConsumer } from "./file-row.js";
import { ReportingPeriod } from "./segment.js";
import { TabsConsumer } from "./tabs.js";
import { PaginationConsumer } from "./pagination.js";
import { TableConsumer } from "./table.js";
import { TooltipConsumer } from "./tooltip.js";
import { ModalExperience } from "./modal.js";
import { DrawerExperience } from "./drawer.js";
import { DropdownMenuConsumer } from "./dropdown-menu.js";
import { SelectConsumer } from "./select.js";
import { PopoverExperience } from "./popover.js";
import {
  ShlzButton,
  ShlzCheckbox,
  ShlzIcon,
  ShlzInput,
  ShlzTextarea,
} from "@shlz/vue";

const spriteUrl = "/packages/icons/dist/sprite.svg";

export function createConsumer(
  iconSizeProbe = false,
  openPopover = false,
  openModal = false,
  openDrawer = false,
) {
  return createSSRApp(
    defineComponent({
      setup(_, { expose }) {
        const presentation = ref({
          size: iconSizeProbe ? "xs" : "md",
          iconOnly: iconSizeProbe,
        });
        const iconProps = ref({ name: "search", spriteUrl, label: "Search" });
        const draft = ref("Initial");
        const aliases = ref(["", ""]);
        const draftInput = ref(null);
        const draftProps = ref({});
        const edits = [];
        const comment = ref("First line\nSecond line");
        const commentTextarea = ref(null);
        const commentProps = ref({ maxlength: 1200 });
        const commentEdits = [];
        const notes = ref(["", ""]);
        const agreement = ref(false);
        const agreementCheckbox = ref(null);
        const agreementProps = ref({ value: "accepted" });
        const agreementEdits = [];
        const choices = ref([false, true]);
        const resetFields = () => {
          draft.value = "Initial";
          comment.value = "First line\nSecond line";
          agreement.value = false;
        };
        const identities = ref(null);
        const badges = ref(null);
        const tabs = ref(null);
        const formNavigation = ref(null);
        const requestStatus = ref(null);
        const notifications = ref(null);
        const snackbarFrame = ref(5);
        const preferences = ref(null);
        const recipients = ref(null);
        const tags = ref(null);
        const emptyState = ref(null);
        const documentList = ref(null);
        const dispatchHistory = ref(null);
        const thread = ref(null);
        const ticket = ref(null);
        const dispatcher = ref(null);
        const fileRows = ref(null);
        const reportingPeriod = ref(null);
        const paginationConsumer = ref(null);
        const calendarGridConsumer = ref(null);
        const tableConsumer = ref(null);
        const tooltipConsumer = ref(null);
        const popoverExperience = ref(null);
        const modalExperience = ref(null);
        const drawerExperience = ref(null);
        const dropdownMenu = ref(null);
        const selectConsumer = ref(null);
        expose({
          identities,
          badges,
          tabs,
          formNavigation,
          requestStatus,
          notifications,
          snackbarFrame,
          preferences,
          recipients,
          tags,
          emptyState,
          documentList,
          dispatchHistory,
          thread,
          ticket,
          dispatcher,
          fileRows,
          reportingPeriod,
          paginationConsumer,
          calendarGridConsumer,
          tableConsumer,
          tooltipConsumer,
          popoverExperience,
          modalExperience,
          drawerExperience,
          dropdownMenu,
          selectConsumer,
          setDraft: (value) => {
            draft.value = value;
          },
          setDraftProps: (next) => Object.assign(draftProps.value, next),
          focusDraft: () => draftInput.value.element.focus(),
          readDraft: () => ({ value: draft.value, edits }),
          setComment: (value) => {
            comment.value = value;
          },
          setCommentProps: (next) => Object.assign(commentProps.value, next),
          focusComment: () => commentTextarea.value.element.focus(),
          readComment: () => ({ value: comment.value, edits: commentEdits }),
          setAgreement: (value) => {
            agreement.value = value;
          },
          setAgreementProps: (next) =>
            Object.assign(agreementProps.value, next),
          focusAgreement: () => agreementCheckbox.value.element.focus(),
          readAgreement: () => ({
            value: agreement.value,
            edits: agreementEdits,
            indeterminate: agreementCheckbox.value.element.indeterminate,
          }),
          setIconProps: (next) => Object.assign(iconProps.value, next),
          setPresentation: (next) => Object.assign(presentation.value, next),
        });
        const count = ref(0);
        const submitted = ref(0);
        const disabled = ref(false);
        const visible = ref(true);
        const variant = ref("neutral");
        const button = ref(null);
        const icon = (id) =>
          h(ShlzIcon, {
            class: "shlz-button__icon",
            name: "plus",
            spriteUrl,
            "data-component-audit-id": `icon-vue-${id}`,
          });
        const action = (label, props = {}) => h(ShlzButton, props, () => label);
        return () =>
          h(
            "main",
            {
              class: "shlz-scope",
              style: "max-width:720px;margin:24px auto;padding:16px",
            },
            [
              h(
                "h1",
                { style: { overflowWrap: "anywhere" } },
                "Vue form consumer",
              ),
              h(ProfileIdentities, { ref: identities }),
              h(TagExamples, { ref: tags }),
              h(FormNavigation, { ref: formNavigation }),
              h(RequestStatus, { ref: requestStatus }),
              h(BadgeExamples, { ref: badges }),
              h(TabsConsumer, { ref: tabs }),
              h(ShlzIcon, {
                ...iconProps.value,
                "data-component-audit-id": "icon-vue-search",
              }),
              h(
                "section",
                { "data-component-audit-id": "button-vue-consumer" },
                [
                  h(
                    "form",
                    {
                      id: "action-form",
                      onReset: (event) => {
                        event.preventDefault();
                        resetFields();
                      },
                      onSubmit: (event) => {
                        event.preventDefault();
                        submitted.value++;
                      },
                    },
                    [
                      h(ShlzInput, {
                        ...draftProps.value,
                        ref: draftInput,
                        id: "draft",
                        name: "draft",
                        label: "Draft",
                        placeholder: "Enter a draft",
                        "data-component-audit-id": "vue-input-draft",
                        "aria-describedby": "draft-hint",
                        modelValue: draft.value,
                        "onUpdate:modelValue": (value) => {
                          edits.push(["model", value]);
                          draft.value = value;
                        },
                        onInput: (event) =>
                          edits.push([event.type, event.target.value]),
                        onChange: (event) =>
                          edits.push([event.type, event.target.value]),
                      }),
                      h("span", { id: "draft-hint" }, "Short title"),
                      visible.value &&
                        action(
                          presentation.value.iconOnly
                            ? icon("probe")
                            : `Actions: ${count.value}`,
                          {
                            size: presentation.value.size,
                            iconOnly: presentation.value.iconOnly,
                            ref: button,
                            id: "reactive-button",
                            "data-command-state": variant.value,
                            class: "consumer-class",
                            style: "vertical-align:middle",
                            "aria-label": "Run action",
                            disabled: disabled.value,
                            variant: variant.value,
                            onClick: () => count.value++,
                          },
                        ),
                      action("Submit", {
                        type: "submit",
                        name: "command",
                        value: "save",
                      }),
                      action("Reset", { type: "reset" }),
                      h(ShlzTextarea, {
                        ...commentProps.value,
                        ref: commentTextarea,
                        id: "comment",
                        name: "comment",
                        label: "Comment",
                        placeholder: "Add details",
                        "data-component-audit-id": "vue-textarea-comment",
                        "aria-describedby": "comment-hint",
                        modelValue: comment.value,
                        "onUpdate:modelValue": (value) => {
                          commentEdits.push(["model", value]);
                          comment.value = value;
                        },
                        onInput: (event) =>
                          commentEdits.push([event.type, event.target.value]),
                        onChange: (event) =>
                          commentEdits.push([event.type, event.target.value]),
                      }),
                      h("span", { id: "comment-hint" }, "Plain text only"),
                      h(ShlzCheckbox, {
                        ...agreementProps.value,
                        ref: agreementCheckbox,
                        id: "agreement",
                        name: "agreement",
                        label: "I accept the processing rules",
                        "data-component-audit-id": "vue-checkbox-agreement",
                        modelValue: agreement.value,
                        "onUpdate:modelValue": (value) => {
                          agreementEdits.push(["model", value]);
                          agreement.value = value;
                        },
                        onInput: (event) =>
                          agreementEdits.push([
                            event.type,
                            event.target.checked,
                          ]),
                        onChange: (event) =>
                          agreementEdits.push([
                            event.type,
                            event.target.checked,
                          ]),
                      }),
                    ],
                  ),
                  action("External submit", {
                    type: "submit",
                    form: "action-form",
                    name: "command",
                    value: "external",
                  }),
                  action("Toggle disabled", {
                    onClick: () => {
                      disabled.value = !disabled.value;
                    },
                  }),
                  action("Toggle mount", {
                    onClick: () => {
                      visible.value = !visible.value;
                    },
                  }),
                  action("Change variant", {
                    onClick: () => {
                      variant.value =
                        variant.value === "neutral" ? "primary" : "neutral";
                    },
                  }),
                  action("Focus action", {
                    onClick: () => button.value?.element?.focus(),
                  }),
                  h(
                    "output",
                    { id: "submissions" },
                    `Submissions: ${submitted.value}`,
                  ),
                ],
              ),
              h(
                "section",
                {
                  "data-component-audit-id": "button-vue-matrix",
                  "aria-label": "Button matrix",
                  style:
                    "display:flex;flex-wrap:wrap;gap:16px;margin-block:24px",
                },
                ["neutral", "primary", "text"].flatMap((mode) =>
                  ["md", "sm", "xs"].map((size) =>
                    action(`${mode} ${size}`, {
                      variant: mode,
                      size,
                      "data-case": `${mode}-${size}`,
                    }),
                  ),
                ),
              ),
              h(
                "section",
                {
                  "data-component-audit-id": "button-vue-stress",
                  style: "width:180px;max-width:100%;display:grid;gap:16px",
                },
                [
                  action(
                    "ОченьДлиннаяНеразрывнаяПодписьКнопкиДляПроверкиПереноса",
                    { id: "long-label" },
                  ),
                  h(
                    ShlzButton,
                    {
                      iconOnly: true,
                      style: "justify-self:start",
                      "aria-label": "Add",
                      size: "sm",
                    },
                    () => icon("small"),
                  ),
                  h(
                    ShlzButton,
                    {
                      iconOnly: true,
                      style: "justify-self:start",
                      "aria-label": "Add large",
                    },
                    () => icon("large"),
                  ),
                  h(ShlzButton, { id: "leading-icon" }, () => [
                    icon("leading"),
                    "Leading",
                  ]),
                  h(ShlzButton, { id: "trailing-icon" }, () => [
                    "Trailing",
                    icon("trailing"),
                  ]),
                ],
              ),
              h(ShlzCheckbox, {
                label: "Externally approved",
                id: "external-agreement",
                name: "externalAgreement",
                form: "action-form",
                value: "yes",
                modelValue: true,
                size: "medium",
                "data-component-audit-id": "vue-checkbox-external",
              }),
              h(ShlzCheckbox, {
                label: "Unavailable agreement",
                id: "disabled-agreement",
                name: "disabledAgreement",
                form: "action-form",
                value: "yes",
                modelValue: true,
                disabled: true,
                "data-component-audit-id": "vue-checkbox-disabled",
              }),
              ...choices.value.map((value, index) =>
                h(ShlzCheckbox, {
                  key: index,
                  id: `choice-${index}`,
                  label: "Choice",
                  modelValue: value,
                  indeterminate: index === 0,
                  "data-component-audit-id": `vue-checkbox-choice-${index}`,
                  "onUpdate:modelValue": (next) => {
                    choices.value[index] = next;
                  },
                }),
              ),
              h(ShlzCheckbox, {
                label:
                  "Очень длинная подпись согласия для проверки переноса в узком окне без выхода за границы",
                id: "long-agreement",
                modelValue: false,
                "data-component-audit-id": "vue-checkbox-long-label",
              }),
              h(ShlzTextarea, {
                label: "Review notes",
                id: "review-notes",
                name: "reviewNotes",
                form: "action-form",
                modelValue: "Readonly\nnotes",
                readonly: true,
                error: "Review required",
                "data-component-audit-id": "vue-textarea-review-notes",
              }),
              h(ShlzTextarea, {
                label: "Archived notes",
                id: "archived-notes",
                name: "archivedNotes",
                form: "action-form",
                modelValue: "Unavailable",
                disabled: true,
                error: "Archived",
                "data-component-audit-id": "vue-textarea-archived-notes",
              }),
              ...notes.value.map((value, index) =>
                h(ShlzTextarea, {
                  key: index,
                  id: `note-${index}`,
                  label: "Note",
                  error: value ? "" : "Enter a note",
                  modelValue: value,
                  "data-component-audit-id": `vue-textarea-note-${index}`,
                  "onUpdate:modelValue": (next) => {
                    notes.value[index] = next;
                  },
                }),
              ),
              h(ShlzInput, {
                label: "Reference",
                name: "reference",
                form: "action-form",
                modelValue: "Fixed",
                readonly: true,
                error: "Outdated",
                size: "medium",
                "data-component-audit-id": "vue-input-reference",
              }),
              h(ShlzInput, {
                label: "Unavailable",
                name: "unavailable",
                form: "action-form",
                modelValue: "Inactive",
                disabled: true,
                error: "Unavailable now",
                "data-component-audit-id": "vue-input-unavailable",
              }),
              ...aliases.value.map((value, index) =>
                h(ShlzInput, {
                  key: index,
                  id: `alias-${index}`,
                  "data-component-audit-id": `vue-input-alias-${index}`,
                  label: "Alias",
                  error: value ? "" : "Enter an alias",
                  modelValue: value,
                  "onUpdate:modelValue": (next) => {
                    aliases.value[index] = next;
                  },
                }),
              ),
              h(DeliveryPreferences, { ref: preferences }),
              h(DocumentList, { ref: documentList }),
              h(DeliveryAttachments),
              h(Dispatcher, { ref: dispatcher }),
              h(DispatchHistory, { ref: dispatchHistory }),
              h(DispatchThread, { ref: thread }),
              h(DispatchReply),
              h(DispatchNote),
              h(Workload),
              h(TicketDiscussion, { ref: ticket }),
              h(FileRowConsumer, { ref: fileRows }),
              h(ReportingPeriod, { ref: reportingPeriod }),
              h(PaginationConsumer, { ref: paginationConsumer }),
              h(DeliveryDate),
              h(CalendarGridConsumer, { ref: calendarGridConsumer }),
              h(TableConsumer, { ref: tableConsumer }),
              h(TooltipConsumer, { ref: tooltipConsumer }),
              h(PopoverExperience, {
                ref: popoverExperience,
                initiallyOpen: openPopover,
              }),
              h(ModalExperience, {
                ref: modalExperience,
                initiallyOpen: openModal,
              }),
              h(DrawerExperience, {
                ref: drawerExperience,
                initiallyOpen: openDrawer,
              }),
              h(DropdownMenuConsumer, { ref: dropdownMenu }),
              h(SelectConsumer, { ref: selectConsumer }),
              h(NotificationSettings, { ref: notifications }),
              h(EmptyStateExamples, { ref: emptyState }),
              h(Recipients, { ref: recipients }),
              h(SaveFeedback, { spriteUrl }),
              h(SendFeedback, { spriteUrl, frame: snackbarFrame.value }),
              h(RequestForm),
              h(DeliveryReview),
            ],
          );
      },
    }),
  );
}
