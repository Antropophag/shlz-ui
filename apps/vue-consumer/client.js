import "./history-timeline.css";
window.serverHistory = [...document.querySelectorAll("#dispatch-history *")];
import "./message-thread.css";
window.serverThread = [...document.querySelectorAll("#dispatch-thread *")];
import "./comment-feed.css";
window.serverComments = [
  ...document.querySelectorAll(
    "#ticket-comments :is(ol,li,article,button,textarea)",
  ),
];
window.deliveryRoots = [
  ...document.querySelectorAll(
    "#delivery-review dialog, #delivery-review [data-shlz-popover]",
  ),
];
import "@shlz/styles/shlz.css";
import "@fontsource/golos-text/400.css";
import "./tabs.css";
import { createConsumer } from "./app.js";

const calendarGridRoot = document.querySelector(
  '[data-component-audit-id="vue-calendar-grid-consumer"]',
);
window.serverCalendarGrid = {
  root: calendarGridRoot,
  nodes: [...calendarGridRoot.querySelectorAll("table,button,td div")],
};
window.serverSnackbars = [...document.querySelectorAll(".shlz-snackbar")];
window.serverNotifications = [
  ...document.querySelectorAll(".shlz-notification:not(.shlz-snackbar)"),
];
window.serverFields = [...document.querySelectorAll("input.shlz-input")].map(
  (node) => ({
    node,
    label: node.getAttribute("aria-labelledby"),
    description: node.getAttribute("aria-describedby"),
  }),
);
window.serverAvatars = [...document.querySelectorAll(".shlz-avatar")];
window.serverBadges = [
  ...document.querySelectorAll(
    '[data-component-audit-id^="vue-badge-"].shlz-badge, [data-component-audit-id^="vue-badge-"].shlz-badge-dot',
  ),
];
window.serverPersonTags = [...document.querySelectorAll(".shlz-person-tag")];
window.serverTags = [...document.querySelectorAll("#tag-examples .shlz-tag")];
window.serverTabs = [...document.querySelectorAll(".shlz-tabs")];
window.serverLinks = [...document.querySelectorAll(".shlz-link")];
window.serverStatuses = [...document.querySelectorAll(".shlz-status")];
window.serverRequestStatus = document.querySelector(
  '[data-component-audit-id="vue-status-request"]',
);
window.serverSwitches = [
  ...document.querySelectorAll("input.shlz-switch__input"),
];
window.serverRadios = [...document.querySelectorAll("input.shlz-radio")];
window.serverSegments = [...document.querySelectorAll("fieldset.shlz-segment")];
window.serverCheckboxes = [
  ...document.querySelectorAll("input.shlz-checkbox"),
].map((node) => ({ node, checked: node.checked }));
window.serverTextareas = [
  ...document.querySelectorAll("textarea.shlz-textarea"),
].map((node) => ({
  node,
  label: node.getAttribute("aria-labelledby"),
  description: node.getAttribute("aria-describedby"),
}));
window.serverDocuments = [...document.querySelectorAll(".shlz-document-row")];
window.serverFileRows = [...document.querySelectorAll(".shlz-file-row")];
window.serverPaginations = [
  ...document.querySelectorAll(
    "nav.shlz-pagination[data-component-audit-id='vue-pagination-consumer']",
  ),
];
window.serverTables = [
  ...document.querySelectorAll(
    "table.shlz-table[data-component-audit-id='vue-table-consumer']",
  ),
];
window.serverIcons = [
  ...document.querySelectorAll(
    "svg.shlz-icon:not(.shlz-rich-text-toolbar__button > svg.shlz-rich-text-toolbar__icon, [data-component-audit-id='file-upload-vue-delivery'] svg.shlz-file-upload__icon, .shlz-pagination .shlz-pagination__icon, .shlz-file-row__visual > svg.shlz-icon, .shlz-document-row[data-component-audit-id^='vue-document-row-'] > .shlz-document-row__actions > .shlz-document-row__action > svg.shlz-icon, .shlz-file-row__action > svg.shlz-icon, .shlz-notification__icon > svg.shlz-icon, .shlz-notification__close > svg.shlz-icon)",
  ),
];
window.serverButton = document.querySelector("#reactive-button");
window.serverEmptyStates = [
  ...document.querySelectorAll("[data-component-audit-id^='vue-empty-state-']"),
];
window.serverTooltipTriggers = [
  ...document.querySelectorAll(
    ".shlz-tooltip[data-component-audit-id^='vue-tooltip-']",
  ),
].map((surface) => ({ surface, trigger: surface.previousElementSibling }));
window.serverDrawers = [
  ...document.querySelectorAll("dialog[data-shlz-drawer]"),
].map((node) => ({ node, id: node.id, open: node.open }));
window.serverModals = [
  ...document.querySelectorAll("dialog[data-shlz-modal]"),
].map((node) => ({ node, id: node.id, open: node.open }));
window.serverDropdownMenus = [
  ...document.querySelectorAll("[data-shlz-dropdown]"),
].map((root) => ({
  root,
  trigger: root.querySelector("button"),
  menu: root.querySelector('[role="menu"]'),
  id: root.querySelector('[role="menu"]').id,
}));
window.serverPopovers = [...document.querySelectorAll("[data-shlz-popover]")];
window.serverSelects = [...document.querySelectorAll("[data-shlz-select]")].map(
  (root) => ({
    root,
    trigger: root.querySelector('[role="combobox"]'),
    listbox: root.querySelector('[role="listbox"]'),
  }),
);
const { searchParams } = new globalThis.URL(window.location.href);
window.serverPopoverState = window.serverPopovers.map((panel) => ({
  panel,
  trigger: panel.previousElementSibling,
  id: panel.id,
  hidden: panel.hidden,
}));
window.serverRequestControls = [
  ...document.querySelectorAll("#request-form [data-component-audit-id]"),
];
const app = createConsumer(
  searchParams.has("iconSizeProbe"),
  searchParams.has("openPopover"),
  searchParams.has("openModal"),
  searchParams.has("openDrawer"),
);
window.serverNote = [...document.querySelectorAll("#dispatch-note *")];
const consumer = app.mount("#app");
window.setButtonPresentation = consumer.setPresentation;
window.setIconProps = consumer.setIconProps;
window.draftForm = {
  set: consumer.setDraft,
  configure: consumer.setDraftProps,
  focus: consumer.focusDraft,
  read: consumer.readDraft,
};
window.commentForm = {
  set: consumer.setComment,
  configure: consumer.setCommentProps,
  focus: consumer.focusComment,
  read: consumer.readComment,
};
window.agreementForm = {
  set: consumer.setAgreement,
  configure: consumer.setAgreementProps,
  focus: consumer.focusAgreement,
  read: consumer.readAgreement,
};
window.identities = consumer.identities;
window.badges = consumer.badges;
window.recipients = consumer.recipients;
window.tags = consumer.tags;
window.tabs = consumer.tabs;
window.formNavigation = consumer.formNavigation;
window.requestStatus = consumer.requestStatus;
window.preferences = consumer.preferences;
window.documentList = consumer.documentList;
window.dispatcher = consumer.dispatcher;
window.fileRows = consumer.fileRows;
window.reportingPeriod = consumer.reportingPeriod;
window.paginationConsumer = consumer.paginationConsumer;
window.tableConsumer = consumer.tableConsumer;
window.tooltipConsumer = consumer.tooltipConsumer;
window.modalExperience = consumer.modalExperience;
window.drawerExperience = consumer.drawerExperience;
window.dropdownMenu = consumer.dropdownMenu;
window.selectConsumer = consumer.selectConsumer;
window.popoverExperience = consumer.popoverExperience;
window.notificationSettings = consumer.notifications;
window.emptyState = consumer.emptyState;
window.setSnackbarFrame = (value) => {
  consumer.snackbarFrame = value;
};
window.consumerHydrated = true;

window.calendarGridConsumer = consumer.calendarGridConsumer;

window.ticket = consumer.ticket;

window.thread = consumer.thread;

window.dispatchHistory = consumer.dispatchHistory;
