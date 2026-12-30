# Какие слои подключать

Это карта **локальной сборки**, а не подтверждение публикации. Для всех строк CSS и контроллеры относятся к core (локальные tarball), Vue — к [приватному адаптеру](components/vue.md). Наличие конкретного семейства в установленной из registry версии не проверено. [Проверка API пакетов](package-api.md) не заменяет пилот обновления [#174](https://github.com/Antropophag/shlz-ui/issues/174); проверенного перехода между версиями пока нет.

Ссылка в первом столбце ведёт к описанию семейства и ограничениям. Примеры: [HTML/JS Showcase](../apps/showcase/src/) и [Vue](components/vue.md). В отличие от [таксономии по SVG](component-taxonomy.md), здесь показаны доступные экспорты, не проектные намерения. См. также [границы проверки доступности](accessibility-support.md).

- Подключите `@shlz/styles/shlz.css` целиком. В таблице — имена исходных модулей, **не** пути импорта и не полный список зависимостей.
- Контроллеры импортируются из `@shlz/behaviors`, компоненты — из `@shlz/vue`. Для Vue не подключайте второй контроллер вручную. Вспомогательные функции, типы и ресурсы `@shlz/icons` не перечислены.
- «—» означает отсутствие отдельного слоя, а не отсутствие взаимодействия: например, Checkbox использует нативный input. Sidebar — композиция приложения. Прикладные таблицы, загрузка документов и ленты используют строки базовых семейств, не отдельные пакеты.

| Семейство                                                            | CSS                          | Контроллер             | Vue                                                      |
| -------------------------------------------------------------------- | ---------------------------- | ---------------------- | -------------------------------------------------------- |
| [avatar](components/avatar.md)                                       | avatar.css                   | —                      | ShlzAvatar                                               |
| [badge](components/badge.md)                                         | status-badge.css             | —                      | ShlzBadge                                                |
| [bar-chart](components/bar-chart.md)                                 | bar-chart.css                | BarChartController     | ShlzBarChart                                             |
| [button](components/button.md)                                       | button.css                   | —                      | ShlzButton                                               |
| [calendar](components/date-picker-calendar.md)                       | calendar.css                 | CalendarController     | —                                                        |
| [calendar-grid](components/calendar-grid.md)                         | calendar-grid.css            | CalendarGridController | ShlzCalendarGrid                                         |
| [card-with-action](components/card-with-action.md)                   | card-with-action.css         | —                      | —                                                        |
| [chart-widget](components/reporting-dashboard.md)                    | reporting-dashboard.css      | —                      | —                                                        |
| [checkbox](components/checkbox.md)                                   | choice.css                   | —                      | ShlzCheckbox                                             |
| [comment-feed](components/comment-feed.md)                           | comment-feed.css             | —                      | ShlzCommentFeed, ShlzCommentItem                         |
| [composer](components/composer-rich-text-toolbar.md)                 | composer.css                 | —                      | ShlzComposer                                             |
| [cover](components/cover.md)                                         | cover.css                    | —                      | —                                                        |
| [dashboard](components/reporting-dashboard.md)                       | reporting-dashboard.css      | —                      | —                                                        |
| [date-field](components/date-picker-calendar.md)                     | date-field.css               | DateFieldController    | —                                                        |
| [date-picker](components/date-picker-calendar.md)                    | date-field.css, calendar.css | DatePickerController   | ShlzDatePicker                                           |
| [document-row](components/document-row.md)                           | document-row.css             | —                      | ShlzDocumentRow                                          |
| [drawer](components/drawer.md)                                       | drawer.css                   | DrawerController       | ShlzDrawer                                               |
| [dropdown-menu](components/dropdown-menu.md)                         | dropdown.css                 | DropdownController     | ShlzDropdownMenu                                         |
| [empty-state](components/empty-state.md)                             | empty-state.css              | —                      | ShlzEmptyState                                           |
| [file-row](components/file-row.md)                                   | file-row.css                 | —                      | ShlzFileRow                                              |
| [file-upload](components/file-upload.md)                             | file-upload.css              | FileUploadController   | ShlzFileUpload                                           |
| [history-timeline](components/history-timeline.md)                   | history-timeline.css         | —                      | ShlzHistoryTimeline, ShlzHistoryEntry, ShlzHistoryPeriod |
| [icon](components/vue.md)                                            | foundation.css               | —                      | ShlzIcon                                                 |
| [input](components/input.md)                                         | field.css                    | —                      | ShlzInput                                                |
| [link](components/link.md)                                           | link.css                     | —                      | ShlzLink                                                 |
| [message-thread](components/message-thread.md)                       | message-thread.css           | —                      | ShlzMessageThread, ShlzMessageItem                       |
| [modal](components/modal.md)                                         | modal.css                    | ModalController        | ShlzModal                                                |
| [notification](components/notification.md)                           | notification.css             | —                      | ShlzNotification                                         |
| [pagination](components/pagination.md)                               | pagination.css               | —                      | ShlzPagination                                           |
| [person-tag](components/person-tag.md)                               | tag.css                      | —                      | ShlzPersonTag                                            |
| [planner-schedule](components/planner-schedule.md)                   | planner-schedule.css         | —                      | ShlzPlannerSchedule                                      |
| [popover](components/popover.md)                                     | popover.css                  | PopoverController      | ShlzPopover                                              |
| [radio](components/radio.md)                                         | choice.css                   | —                      | ShlzRadio                                                |
| [report-card](components/report-card.md)                             | report-card.css              | —                      | —                                                        |
| [rich-text-toolbar](components/composer-rich-text-toolbar.md)        | rich-text-toolbar.css        | —                      | ShlzRichTextToolbar                                      |
| [segment](components/segment.md)                                     | segment.css                  | —                      | ShlzSegment                                              |
| [select](components/select.md)                                       | field.css                    | SelectController       | ShlzSelect                                               |
| [sidebar-application-shell](components/sidebar-application-shell.md) | —                            | —                      | —                                                        |
| [snackbar](components/notification.md)                               | notification.css             | —                      | ShlzSnackbar                                             |
| [status](components/status.md)                                       | status-badge.css             | —                      | ShlzStatus                                               |
| [switch](components/switch.md)                                       | choice.css                   | —                      | ShlzSwitch                                               |
| [table](components/table.md)                                         | table.css                    | —                      | ShlzTable                                                |
| [tabs](components/tabs.md)                                           | tabs.css                     | TabsController         | ShlzTabs                                                 |
| [tag](components/tag.md)                                             | tag.css                      | —                      | ShlzTag                                                  |
| [textarea](components/textarea.md)                                   | field.css                    | —                      | ShlzTextarea                                             |
| [tooltip](components/tooltip.md)                                     | tooltip.css                  | TooltipController      | ShlzTooltip                                              |
