# Целевые границы npm-пакетов Tessera

Продолжение — [сравнение 36, 34, 33, 32, 30 и 26 пакетов, версия каталога и адресные импорты](package-reduction.md).

Предложение для проверки архивами, без изменения [ADR 0421](../handbook/packages-and-boundaries.md). Все имена ниже относятся к области @tessera-grid. Отдельная установка означает отдельное имя пакета. Вариант plugins/sorting оставляет все зависимости манифеста plugins.

## Правило поставки

- У приложения есть выбор между адресной установкой и полным каталогом. Совместимые входы plugins и ui сохраняют прежние именованные экспорты и зависят от своих частей. Обратные ссылки на каталоги запрещены, включая peer-зависимости, типы и CSS.
- core зависит только от ui-primitives среди пакетов Tessera. Плагины используют тот же экземпляр core, установленный приложением. В итоговых манифестах нужен согласованный peer на core. React и React DOM остаются общими.
- Отдельный пакет плагинов не зависит от соседнего пакета плагинов. Код модели или общего представления двух функций имеет одного владельца ниже обеих функций. Фабрика продолжает включать собственную модель и готовые представления. Пользователь не собирает интерфейс вручную.
- В одном архиве устанавливаются все соседние функции. Например, вместе с columnSorting приходит columnSortingModel, вместе с rowDragging — columnDragging. Полная независимость любой пары функций потребовала бы более мелкой поставки.
- Существующие агрегаторы остаются способом получить всё сразу. Смешивание выборочной установки с полным каталогом возвращает стоимость каталога. Старый монолит @tessera-grid/tessera в расчёт не входит.

## Пакеты плагинов

Числа — модель JS и CSS сверх установленного core с учётом транзитивных зависимостей. КБ = 1000 байт до сжатия. Количество пакетов включает core и внутренние зависимости. Суммы строк складывать нельзя.

| Пакет          | Публичные экспорты                                                                     | Пакетов | Добавка, КБ |
| -------------- | -------------------------------------------------------------------------------------- | ------: | ----------: |
| sorting        | columnSorting, columnSortingModel                                                      |       4 |          64 |
| search         | quickSearch, quickSearchModel, columnFilteringModel, useQuickSearchController          |       5 |          72 |
| filters        | columnFiltering                                                                        |       9 |         482 |
| editing        | cellEditing                                                                            |       9 |         587 |
| edit-history   | editHistory, useEditHistory, unsavedChanges, valueChangeFlash, cellErrors              |       4 |         104 |
| cell-selection | cellSelection, cellSelectionModel, cellRangesToHtml, cellRangesToTsv, hasSelectedCells |       4 |         120 |
| row-selection  | rowSelection, rowSelectionModel                                                        |       6 |         173 |
| hierarchy      | rowGrouping, rowGroupingModel, rowExpanding, rowExpandingModel, treeLines              |       4 |          96 |
| row-pinning    | rowPinning, rowPinningModel                                                            |       7 |         210 |
| columns        | columnVisibility, useColumnVisibilityController, columnTotals, textWrap                |       6 |         183 |
| column-sizing  | columnSizing                                                                           |       7 |         202 |
| column-actions | columnPinning, columnAggregation                                                       |       7 |         194 |
| menus          | actionMenus, headerActionMenu, rowActionMenu, contextMenu, rowActions                  |       7 |         204 |
| pagination     | pagination, paginationModel, usePaginationController                                   |       6 |         182 |
| loading        | serverRowModel, infiniteScroll, backToTop, statusSummary, failureLog                   |       4 |         135 |
| drag           | columnDragging, rowDragging, COLUMN_DRAGGING_ID                                        |       7 |         334 |
| export         | dataExport, dataExportModel, exportFormats                                             |       6 |         205 |

Полный plugins дополнительно экспортирует allLabelSets и countViewSettingsValue. Последний уже использует реализацию из ядра. Локальные подписи остаются у функций. Все типы должны следовать за владельцами соответствующих экспортов, это ещё нужно проверить на декларациях.

## UI Kit

| Пакет          | Публичный состав                                                                                                                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ui-primitives  | Button, IconButton, Bubble, TextLink, Spinner, Skeleton, Stub, EmptyState, LoadErrorState, Alert, Tooltip, Popover, NavigationItem, ListItem, PanelStack, провайдеры локали и портала, useGridPortalContainer, useNestedPopupRef |
| ui-choice      | Checkbox, CheckboxGroup, RadioGroup с Item, Switch, Segments, SegmentedLinks                                                                                                                                                     |
| ui-list        | SelectTrigger, ListBox, ListBoxSkeleton                                                                                                                                                                                          |
| ui-select      | Select, Combobox, Tag, TagGroup                                                                                                                                                                                                  |
| ui-fields      | Field, FieldError, TextField, TextArea, TextAreaPopover, Form                                                                                                                                                                    |
| ui-calendar    | Calendar, TimeField и используемая реализация DayPicker и date-fns                                                                                                                                                               |
| ui-date-fields | DateField, DateTimeField, DateRangeField, DateTimeRangeField                                                                                                                                                                     |
| ui-numeric     | NumberField, DecimalField                                                                                                                                                                                                        |
| ui-phone       | PhoneField, телефонные данные и флаги                                                                                                                                                                                            |
| ui-menu        | Menu с разделами                                                                                                                                                                                                                 |

Публичная точка входа может реэкспортировать реализацию из нижнего слоя. Например, базовый Field нужен самому ядру через поиск. Он физически остаётся в ui-primitives, а ui-fields содержит его публичный реэкспорт. В модели нынешний внутренний dates поглощается ui-calendar. Если появится планировщик, его реализация получит отдельный архив. Разделяемые операции дат можно будет выделить вниз. Импорт планировщика из календаря запрещён.

## Шесть внутренних пакетов

| Пакет            | Владение                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| plugin-runtime   | Общие части моделей, преобразования значений, служебные функции и общие элементы Grid UI. Без реализаций публичных фабрик и тяжёлых движков |
| filter-model     | Пересечение поисковых моделей и готового фильтра. Даёт search возможность обходиться без календаря                                          |
| menu-runtime     | Общее представление меню действий и связующий код грида. Доступно закреплению и перетаскиванию без установки menus                          |
| ui-shared        | Общие зависимости контролов, валидация, разметка и состояние полей, разделяемые модули Base UI                                              |
| combobox-runtime | Общая часть Base UI Combobox для редактора и выбора страны, без телефонных ресурсов                                                         |
| mask-runtime     | Общий код Maskito для телефонного и числового вводов                                                                                        |

Внутренние пакеты должны быть доступны в npm как транзитивные зависимости. Их не требуется устанавливать вручную. Они не являются обещанием стабильного пользовательского API. Каждый общий слой должен иметь проверяемый список разрешённых зависимостей, особенно plugin-runtime и ui-shared. Нельзя автоматически переносить туда новый виджет только по числу потребителей.

## Проверка границ

Всего 36 имён с учётом core, 17 групп плагинов, 10 групп UI, 6 внутренних пакетов и двух каталогов.

| Потребитель                                         | Пакетов Tessera | Всего JS и CSS, КБ | Сверх ядра, КБ |
| --------------------------------------------------- | --------------: | -----------------: | -------------: |
| core                                                |               2 |               1167 |              0 |
| core и sorting                                      |               4 |               1231 |             64 |
| sorting, search, pagination и row-selection с ядром |              11 |               1501 |            334 |
| filters и editing с ядром                           |              11 |               1818 |            651 |
| plugins с ядром                                     |              29 |               2653 |           1486 |
| ui отдельно                                         |              14 |               1719 |              — |
| Оба каталога с ядром                                |              36 |               3348 |           2180 |

Проверка всех 17 замыканий допускает DayPicker и модули календаря только у filters и editing, dnd-kit только у drag, сборщик XLSX только у export. Ни один плагин не получает телефонные зависимости, флаги и Maskito. UI не зависит от ядра. В отрицательном тесте добавление Calendar к входу columnSorting остановило проверку на sorting.

Оставшиеся компромиссы видны и без упаковки. При выборе CSV устанавливается код XLSX. Пагинация получает части ListBox через ui-list. Текстовый фильтр получает календарь, поскольку готовый columnFiltering поддерживает даты. Для облегчённого пути уже есть columnFilteringModel без готовой панели. История правок и ошибки, как и настройки колонок, — кандидаты на повторную проверку при росте. Для принятия решения важны реальные архивы и стоимость обновления внутренних пакетов.

## Воспроизведение и пределы модели

1. Выполнить `node tools/research/widget-benchmark/graph.mjs`, сохранить напечатанный каталог как G.
2. Выполнить `node tools/research/widget-benchmark/consumers.mjs G --distribution`. Включены 44 фабрики, служебные экспорты, общий UI и 40 входов компонентов.
3. Выполнить `node tools/research/widget-benchmark/boundaries.mjs G`. Файл boundaries.json содержит владельцев файлов, адресные входы и полные наборы пакетов.

Входы определены заранее. Для каждого строится замыкание импортов, включая динамические и стили. Каждому файлу назначается один владелец, затем проверяются транзитивные зависимости уже между архивами. Модель предполагает разделение общего файла standardPlugins.js на адресные обёртки с сохранением withActionMenus. Без такого изменения общий вход может привести соседние фабрики. Схема владельцев в скрипте экспериментальная, для выпуска её нужно закрепить явными правилами. Сравнение с [предыдущей моделью потребления](plugin-consumption.md) не является сравнением одинаковых метрик. Здесь учтены статические реэкспорты и соседние файлы владельцев.

Это не контрольная установка. Не учтены декларации, внешние зависимости, манифесты, сборные CSS-входы, уведомления и сжатие архивов. До смены ADR проверить pnpm pack, установку без соседних пакетов, соответствие типов и стилей, require, единственность контекстов и размер клиента.

Пример [AG Grid](https://www.ag-grid.com/react-data-grid/upgrading-to-ag-grid-33/) обосновывает удобство общих входов и tree-shaking. [FullCalendar](https://fullcalendar.io/docs/plugin-index) показывает возможность отдельно поставлять Scheduler. [React Aria](https://react-aria.adobe.com/releases/v1-17-0) показывает цену множества зависимостей. Эти примеры не определяют оптимальное число пакетов Tessera.
