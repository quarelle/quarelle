export const core: Record<string, string> = {
  'Action id — the same pair as in a debug-action event (ADR 0125).':
    'Идентификатор действия совпадает с парой из события отладки действия (ADR 0125).',
  "A menu plugin's declaration in a registry entry: which slots get the kebab menu.":
    'Объявление плагина меню в реестре определяет слоты с меню «Ещё».',
  '`auto` — by threshold; `always` — always, ignoring the count.':
    '`auto` — по порогу, `always` — независимо от количества.',
  'Collapse threshold for `auto`.': 'Порог сворачивания для `auto`.',
  'Controls of the popover of an action with a panel.':
    'Управление всплывающей панелью действия.',
  'Element that gets focus on open; without it — the first focusable one.':
    'Элемент, получающий фокус при открытии. По умолчанию первый доступный для фокуса.',
  'An action with its label parameters, as failures and drafts store it.':
    'Действие с параметрами подписи в формате журнала ошибок и черновиков.',
  'Parameters; the function is called only when there is a listener.':
    'Параметры. Функция вызывается только при наличии слушателя.',
  "`'api'` by default.": "По умолчанию `'api'`.",
  'Props of a component at the end of the body (ADR 0081): rows outside the model repeat the widths, pinning and column virtualization window of the body.':
    'Свойства компонента после области данных (ADR 0081). Строки вне модели повторяют ширину, закрепление и окно виртуализации колонок таблицы.',
  '`aria-rowindex` of the row right after the last body row.':
    'Значение `aria-rowindex` строки сразу после последней строки данных.',
  'Skeleton rows after the body — rendered like body rows (ADR 0170, §2).':
    'Скелетоны после области данных отображаются как обычные строки (ADR 0170, §2).',
  'Render window including overscan and pinned columns. Indices may have gaps.':
    'Окно отрисовки с запасом и закреплёнными колонками. Индексы могут идти с пропусками.',
  'Index in leafColumns, in display order.':
    'Индекс в leafColumns в порядке отображения.',
  'Column width in pixels.': 'Ширина колонки в пикселях.',
  'Horizontal offsets in pixels before pinning.':
    'Горизонтальные смещения в пикселях до закрепления.',
  "First answer for a branch: the rows that arrived and the branch total, or their count if it's unknown.":
    'Первый ответ для ветви. Содержит полученные строки и общее число строк ветви. Если оно неизвестно, используется число полученных строк.',
  'Id of a menu action, export format, lazy-children row, saving cell, custom cell action, or the kind of a server action.':
    'Идентификатор действия меню, формата экспорта, строки с подгружаемыми потомками, сохраняемой ячейки или её пользовательского действия либо вид серверной операции.',
  'Visibility of a control placed inside a grid cell.':
    'Видимость элемента управления в ячейке таблицы.',
  'The control supplies its own accessible name and event handlers.':
    'Элемент управления сам задаёт доступное имя и обработчики событий.',
  'Reveal on cell hover or keyboard focus. Set to false to keep the control visible.':
    'Показывает элемент при наведении на ячейку или клавиатурном фокусе. При false элемент виден постоянно.',
  'An action on a body cell; the context is `cell.getContext()`.':
    'Действие в ячейке данных с контекстом `cell.getContext()`.',
  'The action expands or collapses a row: focus on a treegrid row calls it too (`→`/`←`, ADR 0032, W16), without knowing the owner plugin.':
    'Действие раскрывает или сворачивает строку. При фокусе на строке дерева его также вызывают клавиши `→`/`←`, независимо от плагина-владельца (ADR 0032, W16).',
  'Identifier; when folding, duplicates by id are replaced by the last one.':
    'Идентификатор. При объединении записей с одинаковым идентификатором остаётся последняя.',
  "`KeyboardEvent.key` values (`' '` is space) or combinations in `keyComboOf` form — `'Alt+Shift+ArrowUp'`; combinations fire only with `Alt`. The letter or digit of a combination matches the key code, on any layout; letter case doesn't matter (ADR 0220).":
    "Значения `KeyboardEvent.key` (пробел — `' '`) или сочетания в формате `keyComboOf`, например `'Alt+Shift+ArrowUp'`. Сочетания работают только с `Alt`. Буква или цифра определяется по коду клавиши независимо от раскладки и регистра (ADR 0220).",
  'Which action wins when several apply to the same key. `0` by default.':
    'Приоритет действия при совпадении клавиш. По умолчанию `0`.',
  'Shortcut and label for the key summary (ADR 0232, KX18).':
    'Сочетание клавиш и подпись для справки (ADR 0232, KX18).',
  'Whether the action applies to this cell. Always by default.':
    'Применимость действия к ячейке. По умолчанию доступно всегда.',
  'Cell selection summary for the context menu (ADR 0030). Lets an item gate itself on single or multiple selection without a "menu A vs B" branch.':
    'Сводка выделения для контекстного меню (ADR 0030). Пункт может учитывать одиночное или множественное выделение без проверки вида меню.',
  'How many cells are selected.': 'Число выделенных ячеек.',
  'The cell under the pointer is part of the selection.':
    'Ячейка под указателем входит в выделение.',
  'More than one cell is selected.': 'Выделено больше одной ячейки.',
  'Exactly one cell is selected.': 'Выделена ровно одна ячейка.',
  'Parse result of an operation: what was written, skipped and not parsed (saving is separate).':
    'Результат разбора операции. Содержит записанные, пропущенные и нераспознанные значения. Сохранение выполняется отдельно.',
  'The limit question was answered "no" — nothing was written.':
    'Пользователь отклонил превышение лимита. Данные не записаны.',
  'Operation id — also the `id` of the `onCommitEdits` batch.':
    'Идентификатор операции совпадает с `id` пакета `onCommitEdits`.',
  'Text did not parse for the type or failed `validate`.':
    'Текст не соответствует типу или не прошёл проверку `validate`.',
  'The operation exceeds the `max` limit — nothing was written (ADR 0223).':
    'Превышено ограничение `max`. Данные не записаны (ADR 0223).',
  'Non-editable cells: read-only, service, or waiting to be saved.':
    'Ячейки, недоступные для редактирования. Включают служебные, доступные только для чтения и ожидающие сохранения.',
  'Cells that received a value (including an unchanged one).':
    'Ячейки, получившие значение, даже если оно не изменилось.',
  'Server mode: the row count shown next to an option in the filter.':
    'Число строк рядом с вариантом фильтра в серверном режиме.',
  'Unavailable for new edits. Filters may still find existing values.':
    'Недоступно для новых правок. Фильтры по-прежнему находят существующие значения.',
  'Record of an option of an `object` column: `value` is its key, the editor saves the record (ADR 0175, ED8).':
    'Запись варианта колонки типа `object`. Поле `value` содержит ключ, редактор сохраняет всю запись (ADR 0175, ED8).',
  'Associate labels and selectable options with the original data type.':
    'Связывает подписи и варианты выбора с исходным типом данных.',
  "Removes the transform of columns the same way as the plugin's user action: server mode with rollback, the debug-action channel with source `source`.":
    'Снимает преобразование колонок так же, как действие пользователя в плагине. Поддерживает серверный откат и канал отладки с источником `source`.',
  'State for the accessible name — "descending, priority 2 of 3".':
    'Состояние для доступного имени, например «по убыванию, приоритет 2 из 3».',
  'Icon key in `icons` for the state — `sortDesc`, `filterActive`.':
    'Ключ иконки состояния в `icons`, например `sortDesc` или `filterActive`.',
  "Kind: `'sort'`, `'filter'`, `'group'`, or a custom kind of an author's plugin.":
    "Вид преобразования — `'sort'`, `'filter'`, `'group'` или собственный вид стороннего плагина.",
  'Kind name for the list — "sorting", "filter" (ADR 0204, §3).':
    'Название вида в списке, например «сортировка» или «фильтр» (ADR 0204, §3).',
  "The column's transform; `undefined` means it doesn't affect the column.":
    'Преобразование колонки. Значение `undefined` означает, что оно не затрагивает колонку.',
  "A column's current transform.": 'Текущее преобразование колонки.',
  'Total view transforms: the priority number is shown only when there is more than one.':
    'Число преобразований представления. Приоритет виден только при нескольких преобразованиях.',
  'Sort direction.': 'Направление сортировки.',
  'Place among view transforms, from 1: sort priority, grouping level.':
    'Позиция среди преобразований с единицы, например приоритет сортировки или уровень группировки.',
  'Context of a context-menu item: the context of the cell under the pointer + the selection summary.':
    'Контекст пункта меню объединяет контекст ячейки под указателем и сводку выделения.',
  "Summary of the current cell selection (empty when cellSelection isn't used).":
    'Сводка выделения ячеек. Без cellSelection пуста.',
  'Core options the application sets in `useCreateTable` (ADR 0164).':
    'Параметры ядра, задаваемые приложением в `useCreateTable` (ADR 0164).',
  'Active cell controlled by the application — display indexes (KN31, ADR 0171, §4).':
    'Активная ячейка под управлением приложения в индексах отображения (KN31, ADR 0171, §4).',
  "Where row operations run (ADR 0169): `'client'`, `'server'`, or per operation: `sorting`, `filtering`, `search`, `pagination`, `export`; an operation not set runs on the client. Read once at mount.":
    "Место выполнения операций над строками (ADR 0169). Задайте `'client'`, `'server'` или настройте отдельно `sorting`, `filtering`, `search`, `pagination` и `export`. По умолчанию операция выполняется на клиенте. Настройка читается при монтировании.",
  'Custom column data types and overrides of built-in type fields (ADR 0172, §1).':
    'Пользовательские типы данных колонок и переопределения полей встроенных типов (ADR 0172, §1).',
  'BCP 47 locale for formatted dates, calendars, time controls and date filters. Defaults to locale, then en-US.':
    'Локаль BCP 47 для дат, календарей, выбора времени и фильтров дат. По умолчанию locale, затем en-US.',
  'Drafts controlled by the application (ADR 0178, §1): entered but not applied.':
    'Управляемые приложением черновики с введёнными, но ещё не применёнными изменениями (ADR 0178, §1).',
  "`false` — the core doesn't announce changes to screen readers (ADR 0032, W9).":
    'При `false` ядро не сообщает об изменениях экранным дикторам (ADR 0032, W9).',
  '`false` — column order changes are instant, without motion (ADR 0115).':
    'При `false` порядок колонок меняется без анимации (ADR 0115).',
  '`false` — the first render and a whole-window change happen in one pass, without React transitions: for an application with `<ViewTransition>` above the grid (ADR 0203).':
    'При `false` первая отрисовка и смена всего окна происходят за один проход без переходов React. Для приложений с `<ViewTransition>` над таблицей (ADR 0203).',
  'Keyboard navigation between cells (ADR 0021, ADR 0170): the `grid` (`treegrid`) role, roving `tabindex` and keys; without it the grid is `role="table"`.':
    'Клавиатурная навигация между ячейками (ADR 0021, ADR 0170) с ролью `grid` или `treegrid`, перемещаемым `tabindex` и обработкой клавиш. Без неё используется `role="table"`.',
  'Enable grid and plugin keyboard shortcuts. Defaults to true. Basic focus navigation stays available.':
    'Включает сочетания клавиш таблицы и плагинов. По умолчанию true. Базовая навигация фокуса доступна всегда.',
  '`false` — no tooltip on truncated cell text (ADR 0075).':
    'При `false` подсказки для обрезанного текста ячеек отключены (ADR 0075).',
  '`false` — row model changes are instant, without motion (ADR 0107).':
    'При `false` модель строк меняется без анимации (ADR 0107).',
  'Status bar: unset — shown when it has slots, `true` — always, `false` — never (ADR 0046).':
    'Строка состояния по умолчанию видна при наличии слотов, при `true` всегда, при `false` никогда (ADR 0046).',
  'Top toolbar: unset — shown when plugins add buttons, `true` — always, `false` — never (ADR 0046).':
    'Верхняя панель по умолчанию видна при наличии кнопок плагинов, при `true` всегда, при `false` никогда (ADR 0046).',
  "Footer row position (ADR 0118): `'pinned'` stays at the bottom of the scroll area, `'inline'` follows the last row and scrolls with the body.":
    "Положение нижней строки (ADR 0118). В режиме `'pinned'` она закреплена внизу области прокрутки, в режиме `'inline'` следует за последней строкой и прокручивается вместе с данными.",
  'Height of each header row, px; same as `rowHeight` by default, at least 36.':
    'Высота каждой строки заголовка в пикселях. По умолчанию равна `rowHeight`, минимум 36.',
  "Active cell at mount, when the application doesn't control it (EF10).":
    'Начальная активная ячейка при внутреннем управлении (EF10).',
  "Drafts at mount, when the application doesn't control them.":
    'Начальные черновики при внутреннем управлении.',
  'Keyboard platform (ADR 0232, KX11): `apple` uses `Cmd` as the primary modifier, `other` uses `Ctrl`; `auto` (default) detects it from the browser.':
    'Платформа клавиатуры (ADR 0232, KX11). Для `apple` основной модификатор — `Cmd`, для `other` — `Ctrl`. По умолчанию `auto` определяет платформу по браузеру.',
  'BCP 47 language for UI messages, plural rules and lists. Supply translated grid labels via DataGrid.localization.':
    'Язык BCP 47 для сообщений, форм множественного числа и списков. Переводы подписей передайте через DataGrid.localization.',
  'Data load failure (ADR 0096): an `Error` or a string; `null` means no error. With data — a red light under the header and an alert; without data — the error stub.':
    'Ошибка загрузки данных (ADR 0096) в виде `Error` или строки. Значение `null` означает отсутствие ошибки. При наличии данных видны красная полоса под шапкой и уведомление, иначе — заглушка ошибки.',
  "Data loading state (ADR 0106): `'initial'` shows the first-load skeleton (ADR 0060), `'refresh'` shows the refresh glow (ADR 0094), `false` means not loading.":
    "Состояние загрузки данных (ADR 0106). Значение `'initial'` показывает скелетон первой загрузки (ADR 0060), `'refresh'` — свечение обновления (ADR 0094), `false` означает отсутствие загрузки.",
  'Regional data format. Defaults to the inherited locale, then the configured language, then en-US.':
    'Региональный формат данных. По умолчанию наследуется локаль, затем используется заданный язык, затем en-US.',
  'The active cell changed — by arrows, click or Tab.':
    'Активная ячейка изменилась по стрелке, щелчку или Tab.',
  'The next `data` of a client transaction `table.applyRowTransaction` (ADR 0194, §4): the application puts it into `data`. Without a handler, a transaction is not applied in client mode.':
    'Новое значение `data` клиентской транзакции `table.applyRowTransaction` (ADR 0194, §4). Приложение передаёт его в `data`. Без обработчика клиентская транзакция не применяется.',
  "The grid's debug-action channel: what the user, the application or the grid did (ADR 0125).":
    'Канал отладки действий пользователя, приложения и таблицы (ADR 0125).',
  'Drafts changed — from inside the grid or through the table API.':
    'Черновики изменились в таблице или через её API.',
  'A new failure in the failure registry (ADR 0177, §6) — for example, for your error tracker.':
    'Новая запись в реестре ошибок (ADR 0177, §6), например для отправки в систему мониторинга.',
  'Retries loading from the alert and the stub; a promise keeps the button pending.':
    'Повторяет загрузку из уведомления или заглушки. Пока промис не завершён, кнопка показывает ожидание.',
  "Delay and minimum display time of the refresh state with `loading: 'refresh'` (ADR 0094).":
    "Задержка и минимальная длительность индикации обновления при `loading: 'refresh'` (ADR 0094).",
  'Rows on the server for the current query (ADR 0169, §4), after filters and search; `-1` means unknown. The pager, server row model, infinite scroll, `aria-rowcount` and "showing N of M" read it through the core (`rowCountOf`).':
    'Число строк на сервере после фильтрации и поиска (ADR 0169, §4). Значение `-1` означает неизвестное количество. Пагинация, серверная модель, бесконечная прокрутка, `aria-rowcount` и счётчик «Показано N из M» получают число через ядро (`rowCountOf`).',
  'Height of body, footer and skeleton rows, px; 50 by default, at least 40 (ADR 0077).':
    'Высота строк данных, нижней строки и скелетонов в пикселях. По умолчанию 50, минимум 40 (ADR 0077).',
  "Time zone for dates (IANA or `'UTC'`): days, \"today\", presets and wall-clock time of the date filter and export; the browser's zone by default (ADR 0169, §5).":
    "Часовой пояс дат (IANA или `'UTC'`) для календарных дней, текущей даты, предустановок и местного времени в фильтре и экспорте. По умолчанию пояс браузера (ADR 0169, §5).",
  'Rows on the server before filters and search — for "showing N of M".':
    'Число строк на сервере до фильтрации и поиска для счётчика «Показано N из M».',
  'Placement in the automatic toolbar. `false` leaves a custom ViewSettingsButton available (ADR 0443).':
    'Расположение на стандартной панели инструментов. При `false` можно использовать собственный ViewSettingsButton (ADR 0443).',
  'Limits of one cell write operation (ADR 0223): above `confirm` the user is asked, above `max` it is refused; 5,000 and 15,000 by default, `false` means no limits.':
    'Ограничения одной операции записи в ячейки (ADR 0223). Свыше `confirm` требуется подтверждение, свыше `max` операция отклоняется. По умолчанию 5 000 и 15 000. Значение `false` снимает ограничения.',
  'Callbacks for column slices.': 'Обработчики изменений состояния колонок.',
  'Column slices the application passes to the core.':
    'Части состояния колонок, которые приложение передаёт ядру.',
  'An entry of the `dataTypes` registry: a custom type or an override of built-in fields.':
    'Запись реестра `dataTypes` задаёт пользовательский тип или заменяет поля встроенного типа.',
  'Summary functions for columns of the type (ADR 0230, §2).':
    'Функции сводки для колонок этого типа (ADR 0230, §2).',
  'Alignment in the cell and header; start by default (DT9).':
    'Выравнивание в ячейке и заголовке. По умолчанию start (DT9).',
  "Cell editor of the column or type; takes precedence over the plugin's `editor` argument (ADR 0175, ED3).":
    'Редактор колонки или типа имеет приоритет над аргументом `editor` плагина (ADR 0175, ED3).',
  'Type whose fields are inherited unless overridden; without it a custom type is text.':
    'Тип, от которого наследуются непереопределённые поля. Без него пользовательский тип считается текстовым.',
  "Intl options in the table's language. With style 'percent', 15% is stored as 0.15. With style 'unit' and unit 'percent', it is stored as 15. Both accept 15 or 15% in the built-in editor and numeric filter. Currency amounts keep their original scale and accept a bare number, the column currency code or its localized symbol. Measurement columns accept bare numbers or matching localized units. No unit conversion is performed.":
    'Параметры Intl для языка таблицы. При стиле percent значение 15% хранится как 0,15, при стиле unit с единицей percent — как 15. В обоих случаях редактор и числовой фильтр принимают 15 и 15%. Денежные суммы сохраняют исходный масштаб. Допустимы число, код валюты колонки или её локализованный символ. Для измерений можно ввести число с соответствующей локализованной единицей или без неё. Пересчёт единиц не выполняется.',
  'Date → custom-format cell value: how the date editor writes it (ADR 0175, ED15).':
    'Преобразование даты в пользовательский формат при записи из редактора (ADR 0175, ED15).',
  'Value text; takes precedence over `format` (DT7).':
    'Текст значения с приоритетом над `format` (DT7).',
  'Key of an `object` record: equality, filter and grouping; the `id` field by default (TY1).':
    'Ключ записи `object` для сравнения, фильтрации и группировки. По умолчанию поле `id` (TY1).',
  'Label of an `object` record; `label` by default, then `name`, then the key (TY1).':
    'Подпись записи `object`. По умолчанию используется `label`, затем `name`, затем ключ (TY1).',
  'Custom-format cell value → date: display, sorting, filter and export (DT10, DT13).':
    'Преобразование значения пользовательского формата в дату для отображения, сортировки, фильтрации и экспорта (DT10, DT13).',
  'Custom parsing of editor text (ADR 0139).':
    'Пользовательский разбор текста редактора (ADR 0139).',
  'Number of the original action for a deferred outcome.':
    'Номер исходного действия для отложенного результата.',
  'Sequence number within the table instance, from 1.':
    'Порядковый номер в экземпляре таблицы, начиная с 1.',
  'Start and end of a gesture: a drag-resize, a drag, an edit session.':
    'Начало и конец жеста изменения размера, перетаскивания или сеанса редактирования.',
  "`id` of the owner plugin; `'core'` for the core.":
    "Поле `id` плагина-владельца. Для ядра — `'core'`.",
  'Column defaults (ADR 0077): what the application passes extends the default sizes.':
    'Настройки колонок (ADR 0077). Параметры приложения дополняют стандартные размеры.',
  "Tree rows the column aggregate adds up (ADR 0229): `'all'` means all nodes.":
    "Строки дерева, учитываемые при агрегации колонки (ADR 0229). Значение `'all'` включает все узлы.",
  'Flex column weight (ADR 0216): with `1`, columns share the table width.':
    'Вес колонки с гибкой шириной (ADR 0216). При `1` колонки делят ширину таблицы поровну.',
  'A standalone plugin configuration. Use `satisfies DefinePluginConfig<Options>` to retain inferred feature keys.':
    'Самостоятельная конфигурация плагина. Используйте `satisfies DefinePluginConfig<Options>` для сохранения выведенных ключей возможностей.',
  "A menu plugin's declaration (depends on options): which slots get the kebab menu.":
    'Объявление плагина меню определяет по параметрам, в каких слотах показывать меню «Ещё».',
  "The plugin's actions in the catalog (ADR 0182, §1): name → label; one action name for the menu, the failure log, the unsaved-changes panel, announcements and the debug-action channel.":
    'Каталог действий плагина связывает имена с подписями (ADR 0182, §1). Одно имя используется в меню, журнале ошибок, панели несохранённых изменений, объявлениях и канале отладки.',
  'Contribution to the grid body (ADR 0173): cell and row attributes and style variables selected from state, root attributes, events and hook, navigation keys. Names are only `data-<id>-*`, `aria-*` and `--<id>-*`; an exception disables the contribution.':
    'Расширение области данных (ADR 0173). Включает зависящие от состояния атрибуты и переменные стилей ячеек и строк, атрибуты, события и хук корня, клавиши навигации. Допустимы только имена `data-<id>-*`, `aria-*` и `--<id>-*`. Исключение отключает расширение.',
  "The plugin's service column; `cell`/`header` receive its `hooks` (DP19).":
    'Служебная колонка плагина. Компоненты `cell` и `header` получают его `hooks` (DP19).',
  'What the plugin does to the data per column and how to remove it (ADR 0204, §2).':
    'Преобразование данных плагином для каждой колонки и способ его снятия (ADR 0204, §2).',
  'Declarative context-menu items (ADR 0030).':
    'Декларативные пункты контекстного меню (ADR 0030).',
  'Inert reason for `table.getPluginDiagnostics()`; `undefined` means the plugin works.':
    'Причина бездействия для `table.getPluginDiagnostics()`. Значение `undefined` означает, что плагин работает.',
  "The plugin's draft kinds: how to apply, discard and label them (ADR 0178, §1).":
    'Виды черновиков плагина, способы их применения, сброса и формирования подписей (ADR 0178, §1).',
  'A fragment of TanStack v9 stock features (→ `tableFeatures`).':
    'Часть встроенных возможностей TanStack v9 для `tableFeatures`.',
  'Live slice of business callbacks; `undefined` keys are dropped.':
    'Актуальные обработчики приложения. Ключи со значением `undefined` исключаются.',
  'Plugin id; also the scope key for the hooks slice and local state.':
    'Идентификатор плагина и ключ области его хуков и локального состояния.',
  'Keyboard actions on cells (ADR 0021).':
    'Клавиатурные действия с ячейками (ADR 0021).',
  "The plugin's label sets (ADR 0182, §8): `defineLabels` with the plugin id — table dictionary keys `<id>.<key>` that the application translates through `localization`; and label sets of shared modules the plugin renders.":
    'Наборы подписей плагина (ADR 0182, §8). Вызов `defineLabels` с идентификатором плагина задаёт ключи `<id>.<key>`, которые приложение переводит через `localization`. Также включаются подписи общих модулей, отображаемых плагином.',
  "Arguments fixed for the table's lifetime (ADR 0039): the value is taken at mount, a change later is not applied and triggers a dev warning.":
    'Аргументы, фиксируемые при монтировании на весь срок жизни таблицы (ADR 0039). Последующие изменения игнорируются и вызывают предупреждение в режиме разработки.',
  'The model an interface plugin enables (ADR 0120, §3): its factory and the arguments the interface passes to it; `enabled` is always passed.':
    'Модель, подключаемая интерфейсным плагином (ADR 0120, §3). Содержит фабрику и передаваемые ей аргументы. Параметр `enabled` передаётся всегда.',
  'Narrows state slices by arguments (ADR 0039, §4): "stored → allowed" per slice key; the core gives TanStack the effective value without rewriting the stored one. A result with the same fields from the same value is replaced by the previous object (ADR 0171, §1).':
    'Ограничивает части состояния по аргументам (ADR 0039, §4). Для каждого ключа из сохранённого значения получается допустимое. Ядро передаёт его в TanStack без перезаписи исходного значения. При совпадении полей результата для одного входа сохраняется прежний объект (ADR 0171, §1).',
  'Resolved table options (→ `useTable` options). Live (ADR 0039): the core rebuilds them when argument values change; functions from arguments arrive stable.':
    'Итоговые параметры таблицы для `useTable`. Ядро обновляет их при изменении аргументов, сохраняя стабильные ссылки на функции (ADR 0039).',
  'Reconciles plugin state with the table after every render — also for a disabled plugin (ADR 0040, §2). Must be cheap when there is nothing to do.':
    'Согласует состояние плагина с таблицей после каждой отрисовки, даже если плагин отключён (ADR 0040, §2). При отсутствии изменений обработка должна быть быстрой.',
  'Function arguments that affect rendering (predicates): a new function reference re-renders cells (ADR 0039). `on*` callbacks are not included.':
    'Аргументы-предикаты, влияющие на отображение. Новая ссылка на функцию вызывает повторную отрисовку ячеек (ADR 0039). Обработчики `on*` сюда не входят.',
  'Imperative setup after the table is created (a factory from options → an effect on the table; may return a cleanup). Through options the setup sees the factory arguments.':
    'Инициализация после создания таблицы. Фабрика получает параметры с аргументами плагина и создаёт эффект для таблицы с необязательной функцией очистки.',
  'TanStack slices the plugin accepts as arguments `<slice>`, `on<Slice>Change` and `initial<Slice>` (ADR 0120, §4).':
    'Части состояния TanStack, принимаемые плагином через аргументы `<slice>`, `on<Slice>Change` и `initial<Slice>` (ADR 0120, §4).',
  'Declarative slot actions (an inline button or a kebab-menu item).':
    'Декларативные действия слотов в виде встроенной кнопки или пункта меню «Ещё».',
  "The plugin's declarative slots; a function when the slot set depends on factory arguments. The component gets the plugin's channels (`hooks`, local `state`) typed from the declarations of the same call: a mismatch is a compile error (DP7).":
    'Декларативные слоты плагина. Если набор зависит от аргументов фабрики, передайте функцию. Компонент получает каналы плагина (`hooks` и локальное состояние `state`) с типами из того же вызова. Несовпадение вызывает ошибку компиляции (DP7).',
  "Default of the plugin's LOCAL state (the slice value). `definePlugin` generates a v9 feature that seeds the slice under `plugin:<id>`; a slot with `state: true` reads and writes it through the `state: [value, setter]` prop.":
    'Начальное локальное состояние плагина. Функция `definePlugin` создаёт расширение v9 с ключом состояния `plugin:<id>`. Слот с `state: true` читает и изменяет значение через свойство `state: [value, setter]`.',
  'Name of the local slice in arguments (ADR 0171, §4): the plugin accepts `<name>`, `on<Name>Change` and `initial<Name>`, like TanStack slices. With `<name>` the application owns the slice: a change from inside goes to the callback and shows with the new value.':
    'Имя локальной части состояния в аргументах (ADR 0171, §4). Плагин принимает `<name>`, `on<Name>Change` и `initial<Name>` по образцу TanStack. При передаче `<name>` состоянием управляет приложение. Внутреннее изменение вызывает обработчик и отображается при получении нового значения.',
  'Active data indicators contributed to the status bar summary.':
    'Индикаторы активных операций с данными в сводке строки состояния.',
  "The plugin's empty-table stubs — registry entries (ADR 0123, ES14).":
    'Записи реестра заглушек пустой таблицы для плагина (ADR 0123, ES14).',
  '"View settings" sections: a short value, levels or a custom panel (ADR 0215, §5).':
    'Разделы настроек представления с кратким значением, уровнями или собственной панелью (ADR 0215, §5).',
  'Why the action is disabled (ADR 0078): `done` — already done (a check mark), `forbidden` — not allowed at all, for example no permission (a lock). `reason` is the tooltip text.':
    'Причина недоступности действия (ADR 0078). Значение `done` означает, что действие выполнено (галочка), `forbidden` — действие запрещено, например из-за отсутствия прав (замок). Поле `reason` содержит текст подсказки.',
  'Draft kind — declared by the owner plugin.':
    'Вид черновика, объявленный плагином-владельцем.',
  'The value — serializable.': 'Сериализуемое значение.',
  'Behavior of a draft kind (ADR 0178, §1, DR3).':
    'Поведение вида черновика (ADR 0178, §1, DR3).',
  "Catalog action of the kind's owner (ADR 0182, §5): the unsaved-changes panel names the entry with it — what kind of draft it is.":
    'Действие владельца в каталоге (ADR 0182, §5). Панель несохранённых изменений использует его для обозначения вида черновика.',
  'The kind works in this table; `false` makes its drafts inert (DR8).':
    'Доступность вида в этой таблице. При `false` черновики этого вида неактивны (DR8).',
  'Applies the draft; a promise means pending, its rejection is a failure on the object (ADR 0177).':
    'Применяет черновик. Промис означает ожидание, его отклонение регистрирует ошибку объекта (ADR 0177).',
  "Applies the kind's drafts in one action (a batch); without the field — one by one.":
    'Применяет черновики этого вида одним пакетом. Без свойства применяет по одному.',
  'The draft value as one line — for the panel; without the field the panel shows no value.':
    'Однострочное значение черновика для панели. Без свойства значение не показывается.',
  'Discards the draft; without the field — only removes the entry.':
    'Сбрасывает черновик. Без свойства удаляется только запись.',
  'Unfinished input of the kind outside the registry (an open cell edit, ADR 0178, §5): a slice and a flag. The panel counts it, "Apply all" passes it to `applyAll`.':
    'Незавершённый ввод этого вида вне реестра, например открытый редактор ячейки (ADR 0178, §5). Задаётся частью состояния и флагом. Панель учитывает ввод в счётчике, команда «Применить всё» передаёт его в `applyAll`.',
  'What applies now, as one line: the value in the data, the active condition. With it the panel shows "Was" and "Now"; `undefined` means the previous value is unknown, only "Now".':
    'Текущее значение данных или активное условие в одну строку. Панель показывает «Было» и «Стало». При `undefined` прежнее значение неизвестно, видно только «Стало».',
  'A row draft changes how the row looks in the body: new or removed (ADR 0178, §7).':
    'Вид строки с черновиком в области данных — новая или удалённая (ADR 0178, §7).',
  "Panel section title for drafts of a kind with a column target (DR44); without it — the kind's label.":
    'Заголовок раздела панели для черновиков, относящихся к колонке (DR44). По умолчанию подпись вида.',
  'What the draft changes: the data or the view of the selection. "Apply all" applies data first, then the view (ADR 0178, §5); without the field — data.':
    'Область изменения — данные или представление выборки. Команда «Применить всё» сначала меняет данные, затем представление (ADR 0178, §5). По умолчанию данные.',
  'Catalog action (ADR 0182, §5): the log and announcements name the entry by its label in the current dictionary. Built-in code writes only this.':
    'Действие каталога (ADR 0182, §5). Журнал и объявления используют его подпись из текущего словаря. Встроенный код записывает только этот вариант.',
  'One apply: the log groups failures with the same `batch` and the same reason.':
    'Одна операция применения. Журнал объединяет ошибки с одинаковыми `batch` и причиной.',
  "Actions over a set of entries of one source in one call (ADR 0227, §4): the log calls the first entry's function with the keys of all entries of the same `owner`; without the field — `retry`/`discard` of each entry.":
    'Групповые операции с записями одного источника (ADR 0227, §4). Журнал вызывает функцию первой записи с ключами всех записей того же `owner`. Без свойства вызывает `retry` или `discard` для каждой записи.',
  'The entry stands for an unsaved edit: discards it; the entry goes away after the call (ADR 0227, §6). An entry without an edit has no such field — it can only be dismissed.':
    'Сбрасывает несохранённую правку и удаляет запись после вызова (ADR 0227, §6). Для записи без правки поле отсутствует, её можно только закрыть.',
  'One failure per object: a new failure of the same object replaces the entry.':
    'Одна ошибка на объект. Новая ошибка того же объекта заменяет запись.',
  'Action name from the application — already translated, shown as is; without `action`.':
    'Готовое переведённое название действия из приложения. Показывается без изменений, если нет `action`.',
  'The reason from the response.': 'Причина из ответа.',
  'Retry — present only when the source can retry by itself.':
    'Повтор операции. Доступен, только если источник может самостоятельно повторить её.',
  'Time of the failure, ms since the epoch.':
    'Время ошибки в миллисекундах с начала эпохи Unix.',
  "Source: entries with the same `owner` accept each other's keys.":
    'Источник записей. Записи с одинаковым `owner` принимают ключи друг друга.',
  "The table's icon set. Any of them can be overridden through the DataGrid `icons` prop.":
    'Набор иконок таблицы. Любую можно заменить через свойство `icons` компонента DataGrid.',
  'A menu item disabled with a reason (ADR 0078)':
    'Недоступный пункт меню с указанием причины (ADR 0078).',
  'A menu item whose action was rejected (ADR 0078)':
    'Пункт меню с отклонённым действием (ADR 0078).',
  'An `Alert` in the neutral tone without its own icon (ADR 0227)':
    'Нейтральное уведомление `Alert` без собственной иконки (ADR 0227).',
  'An `Alert` in the success tone without its own icon (ADR 0227)':
    'Уведомление `Alert` об успехе без собственной иконки (ADR 0227).',
  'Warning symbol for Alert.': 'Знак предупреждения для Alert.',
  'Autofit width to content (ADR 0217): one column and all columns':
    'Подбор ширины по содержимому для одной или всех колонок (ADR 0217).',
  '"To first column" button in the status bar (ADR 0105)':
    'Кнопка «К первой колонке» в строке состояния (ADR 0105).',
  '"Back to top" button in the status bar (ADR 0082)':
    'Кнопка «Наверх» в строке состояния (ADR 0082).',
  'Checkbox — checked': 'Отмеченный флажок.',
  'Checkbox — indeterminate': 'Флажок в промежуточном состоянии.',
  'Button with the hour and minute list next to the time field (ADR 0183, PK20)':
    'Кнопка списка часов и минут рядом с полем времени (ADR 0183, PK20).',
  'Clear a field and remove a filter in the summary':
    'Очистка поля и удаление фильтра из сводки.',
  'A hidden column in the "Columns" menu: remove its sort, filter and grouping (ADR 0204)':
    'Снятие сортировки, фильтра и группировки скрытой колонки в меню «Колонки» (ADR 0204).',
  "Collapse all rows: by default the same chevron, rotated; a custom icon isn't rotated":
    'Сворачивание всех строк. Стандартная стрелка поворачивается, пользовательская иконка сохраняет ориентацию.',
  'Columns menu button in the toolbar':
    'Кнопка меню колонок на панели инструментов.',
  '"Export" button in the toolbar': 'Кнопка «Экспорт» на панели инструментов.',
  '"Apply" of a draft in the panel (ADR 0178)':
    'Команда «Применить» для черновика в панели (ADR 0178).',
  '"Discard" of a draft in the panel (ADR 0178)':
    'Команда «Сбросить» для черновика в панели (ADR 0178).',
  'Row and column drag indicator': 'Индикатор перетаскивания строк и колонок.',
  'Edit a cell': 'Редактирование ячейки.',
  'Edit history button in the toolbar (ADR 0222)':
    'Кнопка истории изменений на панели инструментов (ADR 0222).',
  'Illustration of an empty edit history (ADR 0222)':
    'Иллюстрация пустой истории изменений (ADR 0222).',
  'Illustration of empty-table stubs (ADR 0123)':
    'Иллюстрация заглушек пустой таблицы (ADR 0123).',
  'Expand rows': 'Раскрытие строк.',
  'Expand all rows — the button in the expand column header (ADR 0160): a double chevron':
    'Двойная стрелка кнопки раскрытия всех строк в заголовке колонки раскрытия (ADR 0160).',
  "An expanded row: by default the same chevron, rotated; a custom icon isn't rotated":
    'Раскрытая строка. Стандартная стрелка поворачивается, пользовательская иконка сохраняет ориентацию.',
  'Export panel axis options (ADR 0074): rows and columns':
    'Выбор строк и колонок в панели экспорта (ADR 0074).',
  'Failure log button in the toolbar (ADR 0177)':
    'Кнопка журнала ошибок на панели инструментов (ADR 0177).',
  'Illustration of an empty failure log (ADR 0177)':
    'Иллюстрация пустого журнала ошибок (ADR 0177).',
  'Filter button in the header (`columnFiltering`)':
    'Кнопка фильтра в заголовке (`columnFiltering`).',
  'Filter button when the column filter is active (the same as `filter` by default)':
    'Кнопка активного фильтра колонки. По умолчанию совпадает с `filter`.',
  'Pagination buttons: first / previous / next / last page':
    'Кнопки перехода на первую, предыдущую, следующую и последнюю страницы.',
  Grouping: 'Группировка.',
  'A grouped column (the same as `group` by default)':
    'Колонка с группировкой. По умолчанию совпадает с `group`.',
  'The "Hide column" item in the header kebab':
    'Пункт «Скрыть колонку» в меню заголовка.',
  'Search field hint: which columns are searched (ADR 0053)':
    'Подсказка о колонках, по которым ведётся поиск (ADR 0053).',
  'Initial load failure. Falls back to a custom emptyState if supplied.':
    'Ошибка первой загрузки. Запасной вариант — пользовательская иконка emptyState, если задана.',
  'Load error banner (ADR 0096)': 'Уведомление об ошибке загрузки (ADR 0096).',
  'Error indicator for a failed popup entry action.':
    'Индикатор ошибки действия пункта панели.',
  'Header actions kebab button': 'Кнопка меню действий заголовка.',
  'The "Paste" answer to the question before pasting (ADR 0219, WR3); "Don\'t paste" uses `clear`':
    'Подтверждение «Вставить» перед вставкой (ADR 0219, WR3). Для «Не вставлять» используется `clear`.',
  'Pin a column': 'Закрепление колонки.',
  'A pinned column (the same as `pin` by default)':
    'Закреплённая колонка. По умолчанию совпадает с `pin`.',
  'Month paging in the date filter calendar (ADR 0047)':
    'Переключение месяцев календаря в фильтре дат (ADR 0047).',
  '"Redo" in the toolbar and menu (ADR 0222)':
    'Команда «Повторить» на панели инструментов и в меню (ADR 0222).',
  'Retry action in error states.': 'Повтор действия при ошибке.',
  'Quick search field in the toolbar (`quickSearch`)':
    'Поле быстрого поиска на панели инструментов (`quickSearch`).',
  'No sorting set': 'Нет сортировки.',
  'Ascending sort': 'Сортировка по возрастанию.',
  'Descending sort': 'Сортировка по убыванию.',
  'Opens the list of active status bar indicators.':
    'Открытие списка активных индикаторов строки состояния.',
  'A section menu item and the section\'s "back" row (ADR 0079)':
    'Пункт перехода в раздел меню и строка «Назад» (ADR 0079).',
  'Column summary — the function of the total and group values (ADR 0230)':
    'Сводка колонки — функция для итога и значений групп (ADR 0230).',
  '"Undo" in the toolbar and menu (ADR 0222)':
    'Команда «Отменить» на панели инструментов и в меню (ADR 0222).',
  'Unsaved-changes panel button in the toolbar (ADR 0178)':
    'Кнопка несохранённых изменений на панели инструментов (ADR 0178).',
  'Illustration of an empty unsaved-changes panel (ADR 0178)':
    'Иллюстрация пустой панели несохранённых изменений (ADR 0178).',
  '"View settings" button in the toolbar (ADR 0215)':
    'Кнопка настроек представления на панели инструментов (ADR 0215).',
  "Labels of the table's controls. Any of them can be overridden through the DataGrid `localization` prop — to translate or reword them.":
    'Подписи элементов управления таблицы. Для перевода или изменения формулировки переопределите подпись через свойство `localization` компонента DataGrid.',
  'An active action that has an unapplied change.':
    'Активное действие с неприменённым изменением.',
  'Action: column summary (ADR 0230, §7)':
    'Настройка сводки колонки (ADR 0230, §7).',
  "Action: cancel the table's pending operations":
    'Отмена незавершённых операций таблицы.',
  'Action: remove a highlight': 'Снятие подсветки.',
  'Action: close a menu': 'Закрытие меню.',
  'Button of an action with an unapplied draft (ADR 0178, §3).':
    'Кнопка действия с неприменённым черновиком (ADR 0178, §3).',
  "Action: entering a cell's action mode": 'Вход в режим действий ячейки.',
  'Action: enter a menu section': 'Вход в раздел меню.',
  "Action: leaving a cell's action mode": 'Выход из режима действий ячейки.',
  'Failure text of a menu action when the error carries none':
    'Текст ошибки действия меню при отсутствии сообщения в ошибке.',
  'Action: an outcome flash on the target':
    'Краткая подсветка результата на целевом элементе.',
  'Action: highlight a row, cell or column':
    'Подсветка строки, ячейки или колонки.',
  'Action: leave a menu section': 'Выход из раздела меню.',
  'Action: the active cell moved': 'Перемещение активной ячейки.',
  'Action: open a menu': 'Открытие меню.',
  "Action: open an action's panel": 'Открытие панели действия.',
  'Action: clear filters from the stub': 'Очистка фильтров из заглушки.',
  'Action: retry loading data': 'Повторная загрузка данных.',
  'Action: a row transaction': 'Транзакция строк.',
  'Description of a menu item whose action is running':
    'Описание пункта меню во время выполнения действия.',
  'Action: saving a cell value from a custom control (`runCellAction`)':
    'Сохранение значения ячейки из пользовательского элемента управления (`runCellAction`).',
  'Action: scroll to a row': 'Прокрутка к строке.',
  'Action: a pending request was replaced by a new one':
    'Замена незавершённого запроса новым.',
  'Action: a server action request and its outcome':
    'Запрос серверного действия и его результат.',
  'Kebab accessible name and tooltip: failed actions':
    'Доступное имя и подсказка меню «Ещё» при ошибках действий.',
  'Server action name in the cancellation announcement (ADR 0153, §8)':
    'Название серверного действия в объявлении об отмене (ADR 0153, §8).',
  'Kebab accessible name and tooltip: pending actions (`names` — their labels, comma-separated)':
    'Доступное имя и подсказка меню «Ещё» при выполнении действий. В `names` передаются их подписи через запятую.',
  'Announcement: the action was cancelled': 'Объявление об отмене действия.',
  'Announcement: a menu action completed':
    'Объявление о завершении действия меню.',
  'Announcement: a menu action was rejected (`error` is the failure text)':
    'Объявление об отклонении действия меню. Поле `error` содержит текст ошибки.',
  'Announcement of the row count after a filter or search':
    'Объявление числа строк после фильтрации или поиска.',
  'Announcement that loading finished (`rows` is the row count)':
    'Объявление о завершении загрузки. Поле `rows` содержит число строк.',
  'Announcement: a menu section opened': 'Объявление об открытии раздела меню.',
  'Client row transaction announcement: rows added and removed (ADR 0199, §6)':
    'Объявление о добавленных и удалённых строках клиентской транзакции (ADR 0199, §6).',
  'Sort change announcement: ascending, descending, sorting removed':
    'Объявление о смене сортировки на возрастающую, убывающую или о её снятии.',
  'A change to a busy object was not accepted: it is still saving (ADR 0177, OB6).':
    'Изменение не принято, поскольку объект ещё сохраняется (ADR 0177, OB6).',
  'Why an item is disabled when the availability check failed':
    'Причина недоступности пункта при ошибке проверки доступности.',
  'Description of a menu item whose availability is being checked (ADR 0078)':
    'Описание пункта меню во время проверки доступности (ADR 0078).',
  'Value of a boolean column cell for screen readers (ADR 0172, DT6)':
    'Значение логической ячейки для экранных дикторов (ADR 0172, DT6).',
  'Cancel button in the pending alert of a server action':
    'Кнопка отмены в уведомлении об ожидании серверного действия.',
  'Name and tooltip of a busy button and a pending menu item: cancel the action (ADR 0153)':
    'Имя и подсказка кнопки или пункта меню для отмены выполняемого действия (ADR 0153).',
  'Accessible name of a cell error dot without an edit button (ADR 0150)':
    'Доступное имя индикатора ошибки ячейки без кнопки редактирования (ADR 0150).',
  'Mark of an unsaved cell value: name and the "was, now" reason.':
    'Имя метки несохранённого значения ячейки и пояснение «Было / Стало».',
  'Discard a rejected cell change (ADR 0177).':
    'Сброс отклонённого изменения ячейки (ADR 0177).',
  'Retry a rejected save in the cell mark popover (ADR 0177).':
    'Повтор отклонённого сохранения из панели метки ячейки (ADR 0177).',
  'Row count of a group next to its value (server grouping, ADR 0144)':
    'Число строк рядом со значением группы при серверной группировке (ADR 0144).',
  'Accessible name of the header actions kebab button (`aria-label`/tooltip)':
    'Доступное имя кнопки меню заголовка (`aria-label` и подсказка).',
  'Data load error (ADR 0096): title of the refresh alert and the first-load stub, retry and close buttons, announcements (`reason` is the reason, if any)':
    'Ошибка загрузки данных (ADR 0096). Заголовок уведомления об обновлении и заглушки первой загрузки, кнопки повтора и закрытия, объявления. Поле `reason` содержит причину при её наличии.',
  "Announcement: a popover or menu module (`name` is the element's label) failed to load":
    'Объявление об ошибке загрузки модуля панели или меню. Поле `name` содержит подпись элемента.',
  'Accessible name of the loading indicator and the first-load skeleton announcement':
    'Доступное имя индикатора загрузки и объявление о скелетоне первой загрузки.',
  'Load-more error row (ADR 0081): text and the retry button':
    'Текст и кнопка повтора в строке ошибки дозагрузки (ADR 0081).',
  'Accessible name of the "back" row of a menu section (ADR 0079)':
    'Доступное имя строки «Назад» в разделе меню (ADR 0079).',
  'Stub: there are no visible columns (ADR 0123)':
    'Заглушка при отсутствии видимых колонок (ADR 0123).',
  'Stub title and the empty-result announcement (ADR 0123)':
    'Заголовок заглушки и объявление о пустом результате (ADR 0123).',
  'The question before pasting, in place of the pending alert, and its buttons (ADR 0219, WR3)':
    'Запрос подтверждения вставки с кнопками вместо уведомления об ожидании (ADR 0219, WR3).',
  'Pending alert of an action on the whole table: its name':
    'Название действия над всей таблицей в уведомлении об ожидании.',
  'Pending alert of a column summary change (ADR 0230, §7)':
    'Уведомление об ожидании изменения сводки колонки (ADR 0230, §7).',
  'Pending alert of a server action (ADR 0153, §5)':
    'Уведомление об ожидании серверного действия (ADR 0153, §5).',
  'Undo and redo are waiting for server row model rows (ADR 0222, §7)':
    'Отмена и повтор ожидают строки серверной модели (ADR 0222, §7).',
  'A cell write is waiting for the answer to the limit question (ADR 0223)':
    'Запись в ячейку ожидает ответа на вопрос о превышении лимита (ADR 0223).',
  'Accessible name of the row actions kebab button (`aria-label`/tooltip)':
    'Доступное имя кнопки меню действий строки (`aria-label` и подсказка).',
  'Error row of a failed server row model block (ADR 0138)':
    'Строка ошибки блока серверной модели строк (ADR 0138).',
  'A menu section row whose items failed to load':
    'Строка раздела меню при ошибке загрузки пунктов.',
  'The server refused a column summary change (ADR 0230, §7)':
    'Сервер отклонил изменение сводки колонки (ADR 0230, §7).',
  'Failure reason of a server action by its kind, when the server sent none (ADR 0116)':
    'Причина ошибки по виду серверного действия, если сервер не указал её (ADR 0116).',
  'Keyboard shortcut summary and its search (ADR 0232, KX17–KX19).':
    'Справка по сочетаниям клавиш и поиск по ней (ADR 0232, KX17–KX19).',
  'Accessible name of the table (`aria-label` on `role="table"`)':
    'Доступное имя таблицы (`aria-label` на элементе с `role="table"`).',
  'Accessible name of the top toolbar (`aria-label` on `role="toolbar"`)':
    'Доступное имя верхней панели инструментов (`aria-label` на элементе с `role="toolbar"`).',
  'The "Settings" button (ADR 0215).': 'Кнопка «Настройки» (ADR 0215).',
  'The "Settings" button with active sections.':
    'Кнопка «Настройки» при наличии активных разделов.',
  'Short value of a section: how many are enabled.':
    'Число включённых параметров в краткой сводке раздела.',
  'Short value of a section: how many drafts (ADR 0178).':
    'Число черновиков в краткой сводке раздела (ADR 0178).',
  'Hidden-column icon next to a level name: tooltip and accessible name.':
    'Подсказка и доступное имя иконки скрытой колонки рядом с названием уровня.',
  "Hint of a level's dot (ADR 0224).":
    'Подсказка индикатора уровня (ADR 0224).',
  'Short value of an inactive section.':
    'Краткое значение неактивного раздела.',
  'Short value of a section that is simply enabled.':
    'Краткое значение включённого раздела без уточнений.',
  'Accessible name of a section row: the name and the full value.':
    'Доступное имя строки раздела включает название и полное значение.',
  'Accessible name of a kebab holding active actions (`count` is their number)':
    'Доступное имя меню «Ещё» с активными действиями. Поле `count` содержит их количество.',
  'The write limit question and its buttons (ADR 0223, §2)':
    'Подтверждение превышения лимита записи и кнопки ответа (ADR 0223, §2).',
  "The table from `useCreateTable` (ADR 0091): typed by shape, without TanStack parameters — a table with specific plugins and data isn't assignable to `Table<any, any>`.":
    'Таблица из `useCreateTable` (ADR 0091) типизирована по структуре без параметров TanStack, поскольку таблица с конкретными плагинами и данными несовместима с `Table<any, any>`.',
  'CSS overrides for DataGrid, including UI Kit controls.':
    'Переопределения CSS для DataGrid и элементов управления UI Kit.',
  'An action on a header cell; the context is `header.getContext()`.':
    'Действие в ячейке заголовка с контекстом `header.getContext()`.',
  'A resolved kebab-menu item (the result of `SlotAction.menuItems`): fields are already computed for `ctx`/`labels`.':
    'Готовый пункт меню «Ещё» из `SlotAction.menuItems`. Поля уже вычислены для `ctx` и `labels`.',
  'Whether the item is checked (a check mark).': 'Отмечен ли пункт галочкой.',
  'Whether the item is disabled.': 'Недоступен ли пункт.',
  'Item icon.': 'Иконка пункта.',
  'Unique item id within the subgroup.':
    'Уникальный идентификатор пункта в подгруппе.',
  'Section items: the item opens them instead of running (ADR 0186, §5).':
    'Пункты раздела, которые открываются вместо выполнения команды (ADR 0186, §5).',
  'Item text and `aria-label`.': 'Текст пункта и `aria-label`.',
  'Item selection handler.': 'Обработчик выбора пункта.',
  'Keep it this many milliseconds, then fade out. Without it — until removed.':
    'Время показа в миллисекундах до начала затухания. По умолчанию до явного удаления.',
  "Highlight group; `'default'` by default.":
    "Группа подсветки. По умолчанию `'default'`.",
  "Text for screen readers: announced and kept as the target's `aria-description`.":
    'Текст для экранных дикторов. Объявляется и сохраняется в атрибуте `aria-description` целевого элемента.',
  'Scroll to the target: a row, cell or column (ADR 0104).':
    'Прокрутка к целевой строке, ячейке или колонке (ADR 0104).',
  'A built-in or custom tone; `warning` by default.':
    'Встроенный или пользовательский тон. По умолчанию `warning`.',
  'Remove it when the promise resolves or rejects.':
    'Убирает подсветку после выполнения или отклонения промиса.',
  'Additional bindings for the same action, in display order.':
    'Дополнительные сочетания клавиш для того же действия в порядке отображения.',
  'Current grid shortcuts and the persistent focus target for a product-owned help dialog.':
    'Текущие сочетания клавиш таблицы и постоянная цель фокуса для диалога справки приложения.',
  'Formats the number of additional bindings in the current locale.':
    'Форматирует число дополнительных сочетаний с учётом текущей локали.',
  'Localized separator between alternative bindings.':
    'Локализованный разделитель альтернативных сочетаний.',
  "Individual bindings formatted for the grid's platform.":
    'Отдельные сочетания клавиш в формате платформы таблицы.',
  "An owner's label set: calling it with the table's labels gives the owner's labels in its language.":
    'Набор подписей владельца. При вызове с подписями таблицы возвращает подписи владельца на её языке.',
  'Keys without word forms.': 'Ключи без форм слова.',
  "Catalog action for a context — different states are different actions: a name of the same owner or another owner's id; `id` by default.":
    'Действие каталога для контекста. Разным состояниям соответствуют разные действия. Укажите имя действия текущего владельца или идентификатор действия другого владельца. По умолчанию `id`.',
  'Toggle state (pinned, sorted, grouped).':
    'Состояние переключателя закрепления, сортировки или группировки.',
  "`false` — selecting doesn't close the menu (overrides the section default); an item with `active` becomes a menu checkbox (ADR 0079).":
    'При `false` выбор оставляет меню открытым независимо от настройки раздела. Пункт с `active` становится флажком меню (ADR 0079).',
  'Whether the action is disabled (the item is inactive but visible) and why. A promise is checked in the menu on kebab hover and open; `signal` is aborted on close, a rejected promise means the check failed (ADR 0078).':
    'Недоступность видимого действия и её причина. Асинхронная проверка запускается при наведении на кнопку меню и при открытии. При закрытии прерывается `signal`. Отклонение промиса означает ошибку проверки (ADR 0078).',
  'Has something not applied (ADR 0178, §3): a dot on the button, the button stays in the row.':
    'Есть неприменённые изменения (ADR 0178, §3). На кнопке видна точка, кнопка остаётся в строке.',
  'Failure text of the action or the check; without it — the error text or the label.':
    'Текст ошибки действия или проверки. По умолчанию сообщение ошибки или подпись.',
  'Value of a section item in small text before the chevron ("Pin … Left"); for a regular item — a second line under the label: what happens after selecting it (ADR 0204, HT5).':
    'Значение раздела мелким шрифтом перед стрелкой, например «Закрепить … Слева». Для обычного пункта — описание результата выбора под подписью (ADR 0204, HT5).',
  'Action icon (inline button and menu item).':
    'Иконка действия для встроенной кнопки и пункта меню.',
  'Unique action id — the deduplication key when collecting, and the catalog action name.':
    'Уникальный идентификатор действия служит ключом устранения повторов и именем в каталоге.',
  'Action label without context: listed in the catalog as `<owner>/<id>` (ADR 0182, §4).':
    'Подпись действия без контекста. В каталоге доступна как `<owner>/<id>` (ADR 0182, §4).',
  "Optional title of the action's subgroup in the menu (`Menu.GroupLabel`).":
    'Необязательный заголовок подгруппы действия в меню (`Menu.GroupLabel`).',
  'Expands the action into SEVERAL menu items (for example sorting asc/desc/clear).':
    'Разворачивает действие в несколько пунктов меню, например сортировку по возрастанию, убыванию и её сброс.',
  'Selection handler (a click on the inline button or menu item). `event` is for modifiers. A promise is a long action: pending and failure show on the kebab and the item (ADR 0078).':
    'Обработчик щелчка по встроенной кнопке или пункту меню. Параметр `event` передаёт модификаторы. Если возвращён промис, ожидание и ошибка видны на кнопке меню и в пункте (ADR 0078).',
  '`signal` is aborted when the user or the application cancels the action (ADR 0153).':
    'Сигнал `signal` прерывается при отмене действия пользователем или приложением (ADR 0153).',
  "Order: a number is the insertion index, `'last'`/`undefined` puts it at the end.":
    "Число задаёт индекс вставки, `'last'` и `undefined` помещают элемент в конец.",
  'Label parameters for a context.': 'Параметры подписи для контекста.',
  'A shortcut like `Mod+Z` (Mod is Cmd on Apple and Ctrl elsewhere; ADR 0232, KX14).':
    'Сочетание клавиш вида `Mod+Z`. На устройствах Apple Mod означает Cmd, на остальных — Ctrl (ADR 0232, KX14).',
  'A section: the item opens the next menu level, `onSelect` is not called (ADR 0079).':
    'Пункт раздела открывает следующий уровень меню без вызова `onSelect` (ADR 0079).',
  "Outcome target (ADR 0152): a rejection of the `onSelect` promise flashes on it; while it is pending, its cells carry `aria-busy`. `defaultTarget` is the default target: the cell or the selection for the context menu, none for kebabs and inline buttons. `false` — no target; `'table'` — the action changes the whole table: a glow under the header, a failure shows as an alert (ADR 0155, §2).":
    "Цель индикации результата (ADR 0152). При отклонении промиса `onSelect` цель подсвечивается, во время ожидания её ячейки получают `aria-busy`. Стандартная цель `defaultTarget` для контекстного меню — ячейка или выделение, для меню «Ещё» и встроенных кнопок цель отсутствует. При `false` индикация на объекте отключена. При `'table'` действие меняет всю таблицу, под заголовком появляется свечение, при ошибке — уведомление (ADR 0155, §2).",
  "Tone (ADR 0206): `'danger'` — the action irreversibly loses user data; the menu item and the slot button are red even at rest. A function gives the tone by context.":
    "Тон действия (ADR 0206). При `'danger'` действие безвозвратно удаляет данные пользователя. Пункт меню и кнопка слота красные даже в покое. Функция определяет тон по контексту.",
  'Whether the action applies in this context (`false` removes it entirely).':
    'Применимость действия в этом контексте. Значение `false` полностью убирает действие.',
  'A menu section (ADR 0079): items right away, or a promise — then with a skeleton.':
    'Раздел меню (ADR 0079). Пункты доступны сразу или через промис со скелетоном на время ожидания.',
  "Default for the section's items: `false` — selecting doesn't close the menu.":
    'Настройка пунктов раздела по умолчанию. При `false` выбор оставляет меню открытым.',
  'The current fold of the plugin set (options, slot actions) — fresher than the `table` options.':
    'Текущий результат объединения параметров и действий слотов плагинов. Обновляется раньше параметров `table`.',
  'Stable return target for a trigger inside a closing popup.':
    'Стабильная цель возврата фокуса для элемента вызова внутри закрывающейся панели.',
  'A new row and its place in the list.': 'Новая строка и её место в списке.',
  'The `body` field of a `definePlugin` entry (ADR 0173).':
    'Поле `body` записи `definePlugin` (ADR 0173).',
  'Body events delegated from the grid root.':
    'События области данных, делегированные корневому элементу таблицы.',
  'The pointer entered another body cell.':
    'Указатель перешёл в другую ячейку данных.',
  'Paste and cut over the body (ADR 0219).':
    'Вставка и вырезание в области данных (ADR 0219).',
  'Row and cell under a body event; an unloaded row has no `row`.':
    'Строка и ячейка события в области данных. У незагруженной строки нет `row`.',
  "An author's contribution to a cell or row: `data-<id>-*` and `aria-*` attributes, `--<id>-*` variables.":
    'Расширение ячейки или строки автором плагина через атрибуты `data-<id>-*` и `aria-*` и переменные `--<id>-*`.',
  "A body cell for an author's contribution.":
    'Ячейка данных для расширения плагином.',
  'Keyboard navigation is enabled on the grid.':
    'Клавиатурная навигация таблицы включена.',
  "Props of a cell owner component (`cellSlot`): hooks and local `state` plus `content` — the cell's own render. The owner decides at runtime whether to show it (`{content}`) or replace it with its own UI (for example, an inline editor).":
    'Свойства владельца ячейки (`cellSlot`) включают хуки, локальное состояние `state` и исходное содержимое ячейки `content`. Владелец решает при отрисовке, показать его (`{content}`) или заменить своим интерфейсом, например встроенным редактором.',
  'Props of a cell component: the native `CellContext` plus the injected hooks slice.':
    'Свойства компонента ячейки включают исходный `CellContext` и переданные хуки.',
  "Props of a plugin cell component with LOCAL state: the hooks slice plus a `state: [value, setter]` pair. `TState` is inferred from the plugin's `state` declaration; the state is private (read through the prop, not the shared `getState`).":
    'Свойства ячейки плагина с локальным состоянием включают хуки и пару `state: [value, setter]`. Тип `TState` выводится из объявления `state` плагина. Закрытое состояние доступно через свойство компонента, минуя общий `getState`.',
  'Props of a header component: the native `HeaderContext` plus the hooks slice.':
    'Свойства компонента заголовка включают исходный `HeaderContext` и хуки.',
  'Rows per body screen: the `PageUp` and `PageDown` step.':
    'Число строк в видимой области данных задаёт шаг `PageUp` и `PageDown`.',
  'A navigation key in the key channel.':
    'Клавиша навигации в канале клавиатурных событий.',
  'Key code: letter shortcuts match on it, on any keyboard layout.':
    'Код клавиши для распознавания буквенных сочетаний независимо от раскладки.',
  "Owners' label sets by their id — for the type of the application's dictionary. An owner augments the interface (`declare module`): `interface PluginLabels { archiveRows: typeof archiveRowsLabels }`.":
    'Наборы подписей по идентификаторам владельцев для типизации словаря приложения. Владелец расширяет интерфейс через `declare module`, например `interface PluginLabels { archiveRows: typeof archiveRowsLabels }`.',
  "The plugin's hooks: live when enabled, from the entry when disabled.":
    'Хуки плагина. Для включённого используются актуальные значения, для отключённого — значения записи.',
  "An author's contribution to the grid root: table attributes, body events, a hook.":
    'Расширение корня таблицы через атрибуты, события области данных и хук.',
  "A body row for an author's contribution.":
    'Строка данных для расширения плагином.',
  "A service column in `definePlugin`: `cell`/`header` are typed by the plugin's `hooks` and receive them without a scope string (ADR 0028, DP19, DP20).":
    'Служебная колонка в `definePlugin`. Компоненты `cell` и `header` получают типы из `hooks` плагина и сами хуки без строкового ключа области (ADR 0028, DP19, DP20).',
  "Width follows the grid's button from the theme (ADR 0135).":
    'Ширина соответствует размеру кнопки таблицы из темы (ADR 0135).',
  'The column takes the free space of the row (ADR 0025).':
    'Колонка занимает свободное место строки (ADR 0025).',
  'Stable base id (visibility and pinning target it).':
    'Постоянный базовый идентификатор для управления видимостью и закреплением.',
  'Hidden header label (ADR 0165): the plugin takes it from its own labels.':
    'Скрытая подпись заголовка из словаря плагина (ADR 0165).',
  "Column pinning — the plugin declares the policy, the core applies it. `when: 'always'` keeps it pinned; `'with-user'` joins the pinned block when the user pinned something on that side.":
    "Плагин задаёт правило закрепления колонки, ядро применяет его. При `when: 'always'` колонка закреплена всегда, при `'with-user'` присоединяется к закреплённой области, когда пользователь закрепляет колонку на этой стороне.",
  "When the column is needed (ADR 0050); without the field — always. The application overrides it with the factory option `column: 'always'`.":
    "Условие добавления колонки (ADR 0050). По умолчанию добавляется всегда. Приложение может переопределить условие параметром фабрики `column: 'always'`.",
  'Placement in the column SET (not pinning).':
    'Место в наборе колонок независимо от закрепления.',
  "An author's contribution to a body target: a selection from table state and a contribution computed from it. The target re-renders only when the selection changes.":
    'Расширение элемента области данных состоит из выборки состояния и вычисленных по ней свойств. Элемент обновляется только при изменении выборки.',
  "Table state keys that `select` reads, directly or through row and cell methods; the target re-renders only when they change. The plugin's own slice is included automatically (ADR 0195).":
    'Ключи состояния, которые `select` читает напрямую или через методы строк и ячеек. Элемент обновляется только при их изменении. Собственное состояние плагина включается автоматически (ADR 0195).',
  'The table as the condition sees it: source rows only.':
    'Представление таблицы для проверки условия содержит только исходные строки.',
  'A rectangle of cells — the same shape as a selection range (ADR 0180, §6): row corners by `id` or index, columns by `id`. When both corner `id`s are set, the range follows the rows; otherwise it follows the indexes.':
    'Прямоугольник ячеек в формате диапазона выделения (ADR 0180, §6). Крайние строки задаются по `id` или индексу, колонки — по `id`. Если заданы оба `id` строк, диапазон следует за строками, иначе за индексами.',
  "How many ms after `loading: 'refresh'` to show the refresh state.":
    "Задержка показа обновления в миллисекундах после установки `loading: 'refresh'`.",
  'Minimum ms a shown refresh state stays visible.':
    'Минимальное время показа обновления в миллисекундах.',
  "Side of the status bar or toolbar (`statusBarSlot`, `toolbarSlot`). Defaults to `'start'` for the status bar and `'end'` for the toolbar (buttons aligned right).":
    "Сторона строки состояния или панели инструментов (`statusBarSlot` и `toolbarSlot`). По умолчанию `'start'` для строки состояния и `'end'` для панели инструментов с кнопками справа.",
  "The plugin's component.": 'Компонент плагина.',
  "Whether the slot counts toward the kebab-menu collapse threshold. `false` is an affordance slot (for example, a resize grip) that doesn't take a place in the count. Counted by default.":
    'Учитывать ли слот в пороге сворачивания меню «Ещё». При `false` служебный элемент, например ручка изменения ширины, не учитывается. По умолчанию слот учитывается.',
  "Toolbar button subgroup (`toolbarSlot` only); `'default'` by default.":
    "Подгруппа кнопок панели инструментов только для `toolbarSlot`. По умолчанию `'default'`.",
  'Unique plugin id (the key must not be dynamic).':
    'Уникальный постоянный идентификатор плагина.',
  'Order relative to neighboring plugins in the slot.':
    'Порядок относительно соседних плагинов в слоте.',
  '`id` of the owner plugin; the core sets it when folding plugins (error boundary, ADR 0037).':
    'Поле `id` плагина-владельца. Ядро задаёт его при объединении плагинов для изоляции ошибок (ADR 0037).',
  'JSX render function.': 'Функция отрисовки JSX.',
  "Whether the entry makes the status bar appear (`statusBarSlot`, ADR 0082). `false` — the entry renders in a status bar shown by other entries or the flag, but doesn't keep it shown.":
    'Влияет ли элемент на показ строки состояния (`statusBarSlot`, ADR 0082). При `false` элемент виден, только если строку включили другие элементы или флаг.',
  'External visibility flag.': 'Внешний флаг видимости.',
  'Failure to load rows `[start, end)` (ADR 0138, §11).':
    'Ошибка загрузки строк `[start, end)` (ADR 0138, §11).',
  'A list change: `delta` rows were inserted at `at`; removed when `delta < 0`.':
    'Изменение списка. Вставлено `delta` строк с позиции `at`. При `delta < 0` строки удалены.',
  'Body rows: by index in the list and by id.':
    'Строки области данных по индексу списка и идентификатору.',
  "`id`s of a tree row's ancestors from the root (server row model, ADR 0162).":
    'Идентификаторы `id` предков строки дерева от корня (серверная модель, ADR 0162).',
  'Row at an index in the list; `undefined` — none, or not loaded yet.':
    'Строка по индексу списка. Значение `undefined` означает, что строки нет или она ещё не загружена.',
  'The source under the layer of rows before saving (ADR 0178, §7): data rows without new ones.':
    'Источник под слоем несохранённых строк (ADR 0178, §7). Содержит строки данных без новых строк.',
  "The branch of an expanded row is waiting for the source's first answer (ADR 0155, §3).":
    'Ветка раскрытой строки ожидает первого ответа источника (ADR 0155, §3).',
  "Rows in branch `parentId` (without it — roots) and whether its total is known; a branch that isn't expanded gives `undefined` (ADR 0159, §4).":
    'Строки ветви `parentId` или корневые строки и признак известного количества. Для нераскрытой ветви возвращается `undefined` (ADR 0159, §4).',
  'Data row by id, including one not shown in the list (collapsed, on another page).':
    'Строка данных по идентификатору, даже если она скрыта в свёрнутой ветви или на другой странице.',
  'Cancels loading a branch: the user cancelled the expand.':
    'Отменяет загрузку ветви при отмене раскрытия пользователем.',
  "List changes after layout `version`, each in the indexes of the layout before it; `undefined` — the log doesn't remember it (ADR 0146, §6).":
    'Изменения списка после версии `version` в индексах перед каждым изменением. Значение `undefined` означает, что журнал уже не хранит версию (ADR 0146, §6).',
  'Rows in the list, including those not loaded yet.':
    'Строки списка, включая ещё не загруженные.',
  'Result set number: grows with new sorting, filters, search and cache reset.':
    'Номер выборки. Увеличивается при изменении сортировки, фильтров, поиска и сбросе кеша.',
  'Failed parts of the list: the body renders an error row with retry in their place.':
    'Блоки с ошибкой загрузки. На их месте отображается строка ошибки с повтором.',
  "Index of a row in the list; `-1` — it's not in the list.":
    'Индекс строки в списке. При отсутствии строки возвращается `-1`.',
  'Virtualizer key of a row — its index, not its id: the virtualizer asks for the keys of all rows on every count change, and the measured height stays with the place in the list (ADR 0138, §14).':
    'Ключ виртуализации — индекс строки. Виртуализатор запрашивает ключи всех строк при каждом изменении их числа, а измеренная высота привязана к позиции в списке (ADR 0138, §14).',
  'Data rows in the result set with server grouping (ADR 0144, §5).':
    'Строки данных выборки при серверной группировке (ADR 0144, §5).',
  "Running index of a row, including on another page; `-1` — it's not in the list.":
    'Сквозной индекс строки с учётом других страниц. При отсутствии строки возвращается `-1`.',
  'Data rows the grid has, including outside the list: another page, a collapsed branch.':
    'Все доступные таблице строки данных, включая другие страницы и свёрнутые ветви.',
  'Failure when nothing is loaded: the error stub replaces the body (ADR 0096). The same object while the failure is the same.':
    'Ошибка при отсутствии загруженных данных. Заглушка заменяет область данных (ADR 0096). Для той же ошибки сохраняется ссылка на объект.',
  'All rows of the list on all pages: loaded ones and the rest by a request bypassing the cache (ADR 0190). More rows than `limit` — `undefined`: a known total is checked before requests.':
    'Все строки со всех страниц. Недостающие запрашиваются в обход кеша (ADR 0190). При превышении `limit` возвращается `undefined`. Известное количество проверяется до запросов.',
  'Rows `[first, last]`: loaded ones right away, others by a request bypassing the window cache.':
    'Строки `[first, last]`. Загруженные доступны сразу, остальные запрашиваются в обход кеша окна.',
  'Moves a row to `index` in branch `parentId` (without it — among roots) right away, without a request (ADR 0159, §2, §4). A row not in the cache is placed from `stray.original` and its place `stray.from` closes; without them — `false`. A branch not loaded — `false`.':
    'Сразу перемещает строку на позицию `index` в ветви `parentId` или среди корней без запроса (ADR 0159, §2, §4). При отсутствии в кеше строка берётся из `stray.original`, а позиция `stray.from` освобождается со сдвигом. Без этих данных возвращается `false`, для незагруженной ветви — `false`.',
  "New rows of the layer and their places in the list; the change log doesn't know them (ADR 0178, DR50).":
    'Новые строки слоя и их позиции в списке. В журнале изменений они не учитываются (ADR 0178, DR50).',
  'Body row window with overscan, and fast scrolling (ADR 0008): the source loads by them.':
    'Окно строк с запасом и признак быстрой прокрутки для загрузки источником (ADR 0008).',
  "Running index of the source's first row: the source is a page of the list (ADR 0158), its indexes start from the page start.":
    'Сквозной индекс первой строки источника. Источник представляет страницу списка (ADR 0158), его индексы отсчитываются от начала страницы.',
  'The page holding the row with a running index; `undefined` — no such row.':
    'Страница строки по сквозному индексу. При отсутствии строки возвращается `undefined`.',
  'Indexes of top-level rows of the current page, from its start (ADR 0188).':
    'Индексы строк верхнего уровня от начала текущей страницы (ADR 0188).',
  "The new result set's window is still loading: previous rows stay under the refresh glow (ADR 0094).":
    'Окно новой выборки загружается. Прежние строки остаются видны под свечением обновления (ADR 0094).',
  'Top-level rows: "Select all" in a tree totals them.':
    'Строки верхнего уровня, которые учитывает команда «Выбрать всё» в дереве.',
  'The top-level row total is known; without it the pager shows "of many" (ADR 0158, §4).':
    'Общее число строк верхнего уровня известно. Иначе пагинация показывает «из многих» (ADR 0158, §4).',
  'The loaded row at `index` of branch `parentId` (without it — roots); none — `undefined`.':
    'Загруженная строка на позиции `index` ветви `parentId` или среди корней. При отсутствии возвращается `undefined`.',
  'The whole list as an array, when it is fully loaded (client mode). Without it, the tree, lines, row motion and the drop position in the body are not computed.':
    'Массив всех строк полностью загруженного списка в клиентском режиме. Без него не вычисляются дерево, линии, движение строк и позиция вставки при переносе.',
  'Rows in a branch at all levels, at the root (`undefined`) — in the whole tree; unknown — `undefined` (server row model, ADR 0162).':
    'Число строк всех уровней ветви. Для корня (`undefined`) учитывается всё дерево. При неизвестном количестве возвращается `undefined` (серверная модель, ADR 0162).',
  'Sorting, filters, search or aggregates changed: the list starts over (ADR 0138, §6); `true` means a new result set started.':
    'При изменении сортировки, фильтров, поиска или агрегатов список строится заново (ADR 0138, §6). Значение `true` означает начало новой выборки.',
  'Total for `aria-rowcount`, `-1` — unknown; takes precedence over the `getTotalRowCount` option.':
    'Общее число строк для `aria-rowcount`. При неизвестном количестве используется `-1`. Приоритет выше параметра `getTotalRowCount`.',
  'Column totals of the result set — from the server response (ADR 0144, §4).':
    'Итоги по колонкам выборки из ответа сервера (ADR 0144, §4).',
  'Tree `aria-*` of a row by index: level, position among siblings and their count — for rows not in the `rows` array (server row model, ADR 0138, §14).':
    'Атрибуты дерева `aria-*` по индексу строки вне массива `rows`. Включают уровень, позицию среди соседей и их число (серверная модель, ADR 0138, §14).',
  'An estimate from loaded rows when the total is unknown: lines, moves and nesting read it.':
    'Оценка общего числа по загруженным строкам для расчёта линий, перемещений и вложенности, когда точное число неизвестно.',
  'The set\'s total is known; otherwise the row has `aria-setsize="-1"` (ADR 0226, §3).':
    'Размер набора известен. В противном случае строка получает `aria-setsize="-1"` (ADR 0226, §3).',
  'Tree lines of a row by index — from the layout, without walking rows (server row model, ADR 0161).':
    'Линии дерева по индексу строки из структуры списка без обхода строк (серверная модель, ADR 0161).',
  'List layout number: grows with each change of rows by index.':
    'Версия структуры списка. Растёт при каждом изменении соответствия строк индексам.',
  'Calls `done` on the first answer for a branch the user expanded; a cached branch, a failure, a request cancelled by the window or by collapsing, or a new result set — no call (ADR 0138, SD55–SD60).':
    'Вызывает `done` при первом ответе для раскрытой пользователем ветви. Пропускает кешированные ветви, ошибки, отмену при смене окна или сворачивании и новую выборку (ADR 0138, SD55–SD60).',
  "Window rows for the current result set arrived; a failure carries the block's reason. A server action's promise instead of the application's answer (ADR 0116).":
    'Получение строк окна текущей выборки. Ошибка содержит причину сбоя блока. Для серверного действия используется промис вместо ответа приложения (ADR 0116).',
  'Rows in a group by its group row (server grouping, ADR 0144); otherwise none.':
    'Строки группы по её заголовку при серверной группировке (ADR 0144). В остальных случаях отсутствуют.',
  'Data rows in a group — for its label (ADR 0184, §8); unknown — `undefined`.':
    'Число строк данных для подписи группы (ADR 0184, §8). При неизвестном количестве возвращается `undefined`.',
  'New rows; without `index` — at the end of the level (on the server — the window is requested again).':
    'Новые строки. Без `index` добавляются в конец уровня. В серверном режиме окно запрашивается заново.',
  'Position of the first new row on the level.':
    'Позиция первой новой строки на уровне.',
  'The branch where rows change; none means the roots.':
    'Ветвь изменения строк. При отсутствии изменяются корни.',
  'Ids of the rows to remove.': 'Идентификаторы удаляемых строк.',
  "The branch total after the transaction, if the application knows it; the client doesn't need it.":
    'Число строк ветви после транзакции, если известно приложению. На клиенте не требуется.',
  'Rows with new data — by their id.':
    'Строки с обновлёнными данными по идентификатору.',
  'Mounted body rows `[first, last]` and fast scrolling.':
    'Смонтированные строки `[first, last]` и признак быстрой прокрутки.',
  'Catalog action — the name of the failure entry and the outcome announcement (ADR 0182, §5).':
    'Действие каталога задаёт имя записи об ошибке и объявление результата (ADR 0182, §5).',
  'An `accepted` flash on the target after success.':
    'Подсветка цели в режиме `accepted` при успехе.',
  "All active cell actions with this id match cancelPending({ kind: 'cellAction', id }).":
    "Все текущие действия ячеек с этим идентификатором подходят под cancelPending({ kind: 'cellAction', id }).",
  "Who shows the pending state: `'cell'` (default) — a wave on the target cells, for an event without a control; `'control'` — the control in the cell shows it, the cell only carries `aria-busy`.":
    "Индикация ожидания. При `'cell'` (по умолчанию) на целевых ячейках видна волна для события без элемента управления. При `'control'` ожидание показывает сам элемент, ячейка получает только `aria-busy`.",
  'Action name from the application — already translated; without `action` and `label` — "Saving".':
    'Переведённое название действия из приложения. Без `action` и `label` используется «Сохранение».',
  'True reruns the entire callback with a fresh signal. A custom handler owns its retry.':
    'При true весь обработчик вызывается повторно с новым сигналом. Собственный обработчик повтора управляет операцией самостоятельно.',
  "Where to place the row; `auto` doesn't move a visible one. `auto` by default.":
    'Положение строки после прокрутки. Режим `auto` оставляет видимую строку на месте. По умолчанию `auto`.',
  '`instant` — jump within a frame (default), `smooth` — animated.':
    'Режим `instant` перемещает за один кадр (по умолчанию), `smooth` — плавно.',
  'Also scroll horizontally to the column.':
    'Дополнительно прокрутить по горизонтали до колонки.',
  "Expand the row's collapsed ancestors.": 'Раскрыть свёрнутых предков строки.',
  "Index of the row in the list if it isn't loaded yet (server row model, ADR 0138, §12): scrolls to it, then the row with this id must end up there.":
    'Индекс ещё не загруженной строки в списке (серверная модель, ADR 0138, §12). После прокрутки по этому индексу должна появиться строка с указанным идентификатором.',
  "Binds a plugin's service column into the column set (injected before the table is built). `make` builds the column; `side`/`order` set placement and order.":
    'Добавляет служебную колонку плагина перед созданием таблицы. Функция `make` строит колонку, `side` и `order` задают положение и порядок.',
  "Service column components with the plugin's channels mixed in — for `make`.":
    'Компоненты служебной колонки с подключёнными каналами плагина для `make`.',
  'Show loading placeholders for search and view settings even when columns are known.':
    'Показывать скелетоны поиска и настроек представления даже при известных колонках.',
  'Skeleton columns when the grid has no columns of its own (`columns: []`).':
    'Колонки скелетона при отсутствии колонок у таблицы (`columns: []`).',
  "Skeleton rows: a number gives exactly that many; `'auto'` fits as many as the height allows (with pagination — no more than the page size).":
    "Число задаёт точное количество строк скелетона. При `'auto'` заполняется доступная высота в пределах размера страницы при пагинации.",
  '`false` — rows outside the scroll area: only their height, no cells.':
    'При `false` у строк за пределами области прокрутки сохраняется только высота без ячеек.',
  'Number of the first row in the body: stripe parity continues the body.':
    'Номер первой строки в области данных для продолжения чередования фона.',
  'A declarative slot action — the single source of truth for a button: icon, label, handler and flags. The core decides how to show it (an inline icon button or a kebab-menu item), so a plugin describes the action as data, not JSX.':
    'Декларативное действие слота задаёт иконку, подпись, обработчик и флаги кнопки. Плагин передаёт данные, а ядро выбирает встроенную кнопку с иконкой или пункт меню «Ещё».',
  'Accessible name of the INLINE button, when it differs from the `label` tooltip.':
    'Доступное имя встроенной кнопки, если оно отличается от подсказки `label`.',
  'Class of the inline button — an escape hatch for plugin-specific presentation.':
    'Класс встроенной кнопки для оформления конкретного плагина.',
  'Whether the action can move into the kebab when collapsing. `true` by default.':
    'Может ли действие перейти в меню «Ещё» при сворачивании. По умолчанию `true`.',
  'Number in the badge of an active INLINE button instead of a dot (ADR 0129).':
    'Число вместо точки на метке активной встроенной кнопки (ADR 0129).',
  'Whether to show the INLINE presentation as a mini menu (popover) from `menuItems`.':
    'Показывать ли мини-меню из `menuItems` при нажатии встроенной кнопки.',
  'An action with a panel: the inline button and the kebab item open a popover with this content (for the kebab — at its button), `onSelect` is not called.':
    'Встроенная кнопка и пункт меню открывают панель с этим содержимым. Для меню панель привязана к его кнопке. Обработчик `onSelect` не вызывается.',
  'Open the panel as a navigable level when entered from the kebab menu.':
    'Открывать панель как вложенный уровень при переходе из меню «Ещё».',
  "`'menu'` — only a kebab item, no inline button; the kebab it causes counts as one button toward the threshold; not shown without a menu plugin. `'auto'` by default.":
    "При `'menu'` доступен только пункт меню. Меню учитывается как одна кнопка при расчёте порога. Без плагина меню действие скрыто. По умолчанию `'auto'`.",
  'Loads the `panel` content (lazy modules): the popover opens after it, and loading starts already on hover and focus of the button.':
    'Загружает отложенные модули содержимого `panel` при наведении на кнопку или получении фокуса. Панель открывается после загрузки.',
  'Reveal on hover or keyboard focus by default. False keeps the inline button visible without marking it active. Does not override `visible` or menu placement.':
    'По умолчанию кнопка появляется при наведении или клавиатурном фокусе. При false она видна постоянно без признака активности. Не меняет `visible` и расположение в меню.',
  'The slot the action renders in.': 'Слот отображения действия.',
  'The button takes focus when the stub appears if this returns `true` (called in an effect).':
    'Кнопка получает фокус при появлении заглушки, если функция в эффекте возвращает `true`.',
  'A core icon key or a plugin icon with its own fallback.':
    'Ключ иконки ядра или иконка плагина с собственным запасным вариантом.',
  "What the condition and the entry's texts know.":
    'Данные, доступные условию и текстам записи.',
  '`false` — the appearance is announced by its own mechanism, not by the registry.':
    'При `false` о появлении сообщает собственный механизм элемента вместо реестра.',
  "Reason name: the key in the grid's `stubs` prop.":
    'Название причины служит ключом свойства `stubs` таблицы.',
  'Icon or illustration with an optional application override, its size in px and its color (a CSS value).':
    'Иконка или иллюстрация с возможностью замены приложением, размером в пикселях и цветом в формате CSS.',
  'Instead of the table (`grid`) or under the header (`body`).':
    'Расположение вместо таблицы (`grid`) или под заголовком (`body`).',
  'Lower takes precedence.': 'Меньшее значение имеет приоритет.',
  'A load failure as the grid sees it (ADR 0096).':
    'Представление ошибки загрузки в таблице (ADR 0096).',
  "What the application's own stub from the `stubs` prop receives.":
    'Параметры пользовательской заглушки из свойства `stubs`.',
  'A plugin entry written by an author (ADR 0164, §3): a fragment of the feature map, table options, and declarative slots, actions and menus. `features` goes into `tableFeatures()`; the rest is folded into table options (`foldEntries`).':
    'Запись плагина (ADR 0164, §3) содержит часть карты возможностей, параметры таблицы и декларативные слоты, действия и меню. Поле `features` передаётся в `tableFeatures()`, остальные объединяются в параметры таблицы через `foldEntries`.',
  "A menu plugin's declaration: which slots get the kebab menu.":
    'Объявление плагина меню задаёт слоты для меню «Ещё».',
  "The plugin's actions in the catalog: name → label or a reference (ADR 0182, §1).":
    'Действия плагина в каталоге связывают имена с подписями или ссылками (ADR 0182, §1).',
  "The plugin's service column (for example, the expand or selection column).":
    'Служебная колонка плагина, например для раскрытия или выбора строк.',
  'Inert reason for `table.getPluginDiagnostics()` (ADR 0022).':
    'Причина бездействия для `table.getPluginDiagnostics()` (ADR 0022).',
  "The plugin's draft kinds (ADR 0178, §1).":
    'Виды черновиков плагина (ADR 0178, §1).',
  'Presence means enabled.': 'Наличие означает включение.',
  'Fragment for `tableFeatures({...})`, for example `{ rowSortingFeature, sortedRowModel, sortFns }`. Optional: an entry may carry only declarative actions or menus (slotActions/actionMenu) without its own feature.':
    'Фрагмент для `tableFeatures({...})`, например `{ rowSortingFeature, sortedRowModel, sortFns }`. Необязателен для записей только с действиями или меню (slotActions/actionMenu) без собственной реализации возможности.',
  "Live slice of the plugin's business hooks (callbacks and flags), read through `table.getHooks()`. Unlike `options`/`slots`, it is NOT memoized by the set's signature — it is folded on every render (`foldHooks`) so callbacks stay current when called. The top-level key is the plugin scope.":
    'Актуальные обработчики и флаги плагина доступны через `table.getHooks()`. В отличие от `options` и `slots` они объединяются при каждой отрисовке (`foldHooks`) без кеширования по сигнатуре набора. Верхний ключ задаёт область плагина.',
  'Label sets of the plugin and of the shared modules it renders (ADR 0182, §8).':
    'Подписи плагина и отображаемых им общих модулей (ADR 0182, §8).',
  'The model an interface plugin carries; the core expands it into its own entry (ADR 0120, §3).':
    'Модель интерфейсного плагина, которую ядро разворачивает в отдельную запись (ADR 0120, §3).',
  'Narrows state slices by plugin parameters (ADR 0039, §4): "stored → allowed" per slice key. The core gives TanStack the effective value without rewriting the stored one.':
    'Ограничивает части состояния параметрами плагина (ADR 0039, §4). По каждому ключу ядро передаёт TanStack допустимое значение, сохраняя исходное.',
  'Table options of the feature (for example `{ enableSorting: true }`) — merged into `useTable` options.':
    'Параметры возможности, например `{ enableSorting: true }`, добавляемые к параметрам `useTable`.',
  'Reconciles plugin state with the table after every render (ADR 0040, §2): the core calls it for every present entry, including disabled ones. It must be cheap when there is nothing to reconcile.':
    'Согласует состояние плагина с таблицей после каждой отрисовки (ADR 0040, §2). Вызывается для всех записей, включая отключённые. При отсутствии изменений обработка должна быть быстрой.',
  "Imperative setup AFTER the table is created (a generic escape hatch): a side effect that can't be expressed through a feature or options (for example, rowActions writes an auto-width slice through `table.setColumnAutoSizing`). The core runs the setups of active entries in one `useEffect`; it may return a cleanup.":
    'Инициализация после создания таблицы для эффектов, которые нельзя задать параметрами или возможностью. Например, rowActions записывает автоширину через `table.setColumnAutoSizing`. Ядро запускает инициализацию активных записей в одном `useEffect` с возможностью вернуть функцию очистки.',
  'Declarative slot actions (kebab or inline).':
    'Декларативные действия слотов в меню или встроенных кнопках.',
  "The plugin's declarative slots.": 'Декларативные слоты плагина.',
  "The plugin's empty-table stubs — registry entries (ADR 0123).":
    'Записи реестра заглушек пустой таблицы для плагина (ADR 0123).',
  '"View settings" sections (ADR 0215, §5).':
    'Разделы настроек представления (ADR 0215, §5).',
  'Props of a toolbar button component — the whole table (no column context).':
    'Кнопка панели инструментов получает всю таблицу без контекста колонки.',
  'Replaceable presentation roles. Components receive the same target bindings as the built-in control.':
    'Заменяемые роли представления. Компоненты получают те же привязки к цели, что и встроенный элемент.',
  'Banner presentation. Assign titleId to the visible heading and render the supplied actions.':
    'Отображение уведомления. Назначьте titleId видимому заголовку и выведите переданные действия.',
  'Count or dot. Forward the placement attributes and ref to the outer span.':
    'Счётчик или точка. Передайте атрибуты размещения и ref внешнему элементу span.',
  'Inline calendar for date editors and filters. Report a day, even for ranges.':
    'Встроенный календарь редакторов и фильтров дат. Передавайте один день даже при выборе диапазона.',
  'Cell issue trigger and presentation of its reason, details and commands.':
    'Кнопка проблемы ячейки и отображение причины, подробностей и команд.',
  'Search and list in the built-in lookup editor. Return opaque keys unchanged.':
    'Поиск и список встроенного редактора справочника. Возвращайте ключи без преобразований.',
  'Accessible name of the search input.': 'Доступное имя поля поиска.',
  "Controlled dropdown. Mount its surface in this grid's portal.":
    'Управляемый выпадающий список. Разместите панель в портале этой таблицы.',
  'Already filtered. Virtualize in the adapter if needed.':
    'Варианты уже отфильтрованы. При необходимости добавьте виртуализацию в адаптер.',
  'Current search text. Report only user edits, never a selection or blur reset.':
    'Текущий поисковый запрос. Сообщайте только о правках пользователя, исключая выбор и сброс при потере фокуса.',
  'Focus the search input on entry and retry.':
    'Переводит фокус в поле поиска при входе и повторной попытке.',
  'Non-interactive result for empty country, column and shortcut searches.':
    'Неинтерактивная заглушка пустой выдачи поиска стран, колонок и сочетаний клавиш.',
  'Single-line grid searches, filter conditions and page numbers. Forward native props and ref to the input.':
    'Однострочное поле для поиска, условий фильтра и номера страницы. Передайте нативные свойства и ref элементу input.',
  'An action in this menu is running. The trigger remains available for cancellation.':
    'Идёт выполнение действия меню. Кнопка вызова остаётся доступной для отмены.',
  "Refresh indicator, mounted for the grid's timed display interval. Use the label as its accessible name.":
    'Индикатор обновления монтируется на заданное таблицей время. Используйте подпись как доступное имя.',
  'Replace the complete record, including accessible actions and focus targets.':
    'Заменяет всю запись, включая доступные действия и цели фокуса.',
  'Independent buttons with accessible names.':
    'Независимые кнопки с доступными именами.',
  'Description below the title.': 'Описание под заголовком.',
  'Metadata before the buttons.': 'Метаданные перед кнопками.',
  'Message from a failed operation on the record.':
    'Сообщение об ошибке операции с записью.',
  'Use intrinsic height instead of reserving two lines for the description.':
    'Высота по содержимому без резервирования двух строк описания.',
  'Adds a primary button and handles activation of the entry.':
    'Добавляет основную кнопку и обрабатывает активацию записи.',
  'Decorative leading content hidden from screen readers.':
    'Декоративное содержимое в начале, скрытое от экранных дикторов.',
  'Explain the leading marker on hover and keyboard focus.':
    'Пояснение начальной метки при наведении и клавиатурном фокусе.',
  'Title and accessible name of the primary button.':
    'Заголовок и доступное имя основной кнопки.',
  'Contents of a failed page in a list or grid. Forward retryProps and both handlers to the retry button.':
    'Содержимое страницы при ошибке загрузки списка или таблицы. Передайте retryProps и оба обработчика кнопке повтора.',
  'Navigation attributes for the focusable retry button.':
    'Атрибуты навигации для кнопки повтора, принимающей фокус.',
  "Non-interactive content inside the menu group's accessible label.":
    'Неинтерактивное содержимое доступной подписи группы меню.',
  'Forward all bindings, children and ref to a single div.':
    'Передайте все привязки, дочерние элементы и ref одному элементу div.',
  'Replace the complete navigation row, including focus and accessibility.':
    'Заменяет строку перехода целиком, включая управление фокусом и доступностью.',
  'Hidden accessible description supplied by the parent.':
    'Скрытое описание для вспомогательных технологий от родительского компонента.',
  'Layout class for this level.': 'Класс компоновки текущего уровня.',
  'Description below the label.': 'Описание под подписью.',
  'Use forward for a trailing arrow or back for a leading return arrow.':
    'Значение forward размещает стрелку в конце, back — стрелку возврата в начале.',
  'Blocks navigation and hides the arrow. The button remains focusable.':
    'Блокирует переход и скрывает стрелку. Кнопка сохраняет возможность получить фокус.',
  'Opens a section or goes back. Omit for a static row.':
    'Открывает раздел или возвращает назад. Для статической строки пропустите свойство.',
  'Align static values with adjacent destinations.':
    'Выравнивает статические значения по соседним строкам перехода.',
  'Leading decoration.': 'Элемент перед подписью.',
  'Destination label.': 'Подпись перехода.',
  'Trailing value.': 'Значение после подписи.',
  'Allow the label to occupy multiple lines.':
    'Разрешает многострочную подпись.',
  'Confirmation of a pending action. Submit either answer once and restore focus when closing a modal.':
    'Подтверждение ожидающего действия. Передайте ответ один раз и восстановите фокус при закрытии модального окна.',
  'Complete single-choice control for numeric page sizes and string filter operators.':
    'Полный элемент одиночного выбора числового размера страницы или строкового оператора фильтра.',
  'Loading placeholder. Forward dimensions, class and style to its root.':
    'Заглушка загрузки. Передайте размеры, класс и стили корневому элементу.',
  'Display a status count. Render children as the label to preserve adaptive text and screen reader semantics.':
    'Счётчик состояния. Используйте children как подпись для адаптивного текста и корректного озвучивания.',
  'Focusable status indicator named by its reason.':
    'Индикатор состояния с возможностью фокусировки. Доступное имя задаётся причиной.',
  'Multiline editor in TextAreaPopover. Forward the ref and editing handlers to the textarea.':
    'Многострочный редактор в TextAreaPopover. Передайте ref и обработчики редактирования элементу textarea.',
  'Local clock in a date-time editor or filter. Each endpoint has its own field.':
    'Локальное время в редакторе или фильтре даты и времени. Для каждой границы используется отдельное поле.',
  "Presentation of toolbar commands. Defaults to the table's IconButton adapter.":
    'Отображение команд панели инструментов. По умолчанию используется адаптер IconButton таблицы.',
  'Tooltip surface for controls and clipped text. Forward the ref, DOM attributes and pointer handlers to its root and render children.':
    'Подсказка для элементов управления и обрезанного текста. Передайте ref, атрибуты DOM и обработчики указателя корневому элементу и выведите children.',
  'Navigation scoped to one table. Only the most recent request may complete.':
    'Навигация в пределах одной таблицы. Завершиться может только последний запрос.',
  'Check current availability without opening or loading the destination.':
    'Проверка доступности без открытия или загрузки цели перехода.',
  'Request a transition and resolve with its outcome, including failures.':
    'Запрашивает переход и возвращает его результат, включая ошибку.',
  'Replace the current destination. Dispose this registration on unmount.':
    'Заменяет текущую цель. При размонтировании отмените регистрацию.',
  'Limits of one cell write operation (ADR 0223, §1).':
    'Ограничения одной операции записи в ячейки (ADR 0223, §1).',
  'More cells than this — ask before writing.':
    'При превышении этого числа ячеек запросить подтверждение записи.',
  'More cells than this — refuse without writing.':
    'При превышении этого числа ячеек отклонить операцию без записи.',
  'Action label: one for every place the action is shown (ADR 0182, §3).':
    'Общая подпись действия для всех мест его отображения (ADR 0182, §3).',
  "An owner's actions: action name → label, or a reference to another owner's action with the same label (a context-menu item that runs someone else's action).":
    'Действия владельца. Имени соответствует подпись или ссылка на действие другого владельца с такой же подписью, например при вызове чужого действия из контекстного меню.',
  'Action tone (ADR 0206).': 'Тон действия (ADR 0206).',
  'Props of a cell or row slot component — the v9 cell context.':
    'Свойства компонента слота ячейки или строки — контекст ячейки v9.',
  'A change to one cell: typed or pasted text is parsed by the column type, a value is written as is.':
    'Изменение одной ячейки. Введённый или вставленный текст разбирается по типу колонки, готовое значение записывается без изменений.',
  'Where an operation came from: built-in triggers, the application, undo and redo (ADR 0222).':
    'Источник операции — встроенный элемент, приложение, отмена или повтор (ADR 0222).',
  'Grid theme (ADR 0090): from an ancestor with `.dark`, always light, or always dark.':
    'Тема таблицы (ADR 0090) определяется предком с `.dark` либо задаётся как постоянно светлая или тёмная.',
  'Static or remote options for a column. Object columns accept original records. With `multiple`, editing, sorting and grouping treat the array as a set of keys. Text export retains the original order and duplicates.':
    'Локальные или удалённые варианты колонки. Объектные колонки принимают исходные записи. При `multiple` редактор, сортировка и группировка рассматривают массив как множество ключей. Текстовый экспорт сохраняет исходный порядок и повторы.',
  'A context-menu action (ADR 0030): a menu descriptor without a slot or inline presentation.':
    'Действие контекстного меню (ADR 0030) без слота и встроенной кнопки.',
  'Increased contrast (ADR 0088): by system setting, always, or never.':
    'Повышенная контрастность (ADR 0088) по настройке системы, всегда или никогда.',
  'Data mode: one for all operations or per operation; an operation not set runs on the client.':
    'Режим обработки данных для всех операций или каждой отдельно. По умолчанию операция выполняется на клиенте.',
  'Row operations that run on the client or the server.':
    'Операции со строками на клиенте или сервере.',
  '`Intl.NumberFormat` or `Intl.DateTimeFormat` options, depending on the base type.':
    'Параметры `Intl.NumberFormat` или `Intl.DateTimeFormat` в зависимости от базового типа.',
  'Where an action came from: pointer, keyboard, an application call, or the grid itself.':
    'Источник действия — указатель, клавиатура, вызов приложения или сама таблица.',
  'The `disabled` answer: `true` means forbidden without a text.':
    'Результат проверки `disabled`. Значение `true` означает запрет без пояснения.',
  'Draft target: a cell, a row or a column.':
    'Цель черновика — ячейка, строка или колонка.',
  'Failure target: a cell, row, column, range, the whole table, or a process outside the table.':
    'Цель ошибки — ячейка, строка, колонка, диапазон, вся таблица или внешний процесс.',
  'Outcome: something appeared here, the server accepted the write, the grid reverted it; the value changed from outside, went up, went down (ADR 0221).':
    'Результат — появление объекта, подтверждение записи сервером, откат таблицей, внешнее изменение, увеличение или уменьшение значения (ADR 0221).',
  'Target of a flash and a highlight (ADR 0134, ADR 0152).':
    'Цель вспышки и подсветки (ADR 0134, ADR 0152).',
  'Footer row position (ADR 0118).': 'Положение нижней строки (ADR 0118).',
  'The feature-set type: the always-on `commonFeature` + `columnOrderingFeature` (the grid always needs column order and indexes — getIndex/getIsFirstColumn/getIsLastColumn) + entry slots.':
    'Тип набора возможностей включает всегда активные `commonFeature` и `columnOrderingFeature` и слоты записей. Таблице всегда нужны порядок и индексы колонок для getIndex, getIsFirstColumn и getIsLastColumn.',
  'An action in a column HEADER slot.': 'Действие слота заголовка колонки.',
  'Header slots (a subset of `SlotName`).':
    'Слоты заголовка из набора `SlotName`.',
  'Props of a header slot component — the v9 header context.':
    'Свойства компонента слота заголовка — контекст заголовка v9.',
  'Icons receive only a size and a class — enough for lucide icons and for the in-house `SvgIcon`. The narrow type avoids incompatibilities between `SVGProps` and `LucideProps`.':
    'Иконки получают только размер и класс. Этого достаточно для Lucide и внутреннего `SvgIcon`. Узкий тип устраняет несовместимость `SVGProps` и `LucideProps`.',
  'A grid icon key or a plugin-owned default that DataGrid.icons can override by key.':
    'Ключ иконки таблицы или стандартная иконка плагина, которую можно заменить по ключу в DataGrid.icons.',
  'Keyboard platform: `apple` means macOS, iPadOS, iOS.':
    'Платформа клавиатуры. Значение `apple` соответствует macOS, iPadOS и iOS.',
  "Core option: `'auto'` detects it from the browser.":
    "Параметр ядра. При `'auto'` платформа определяется по браузеру.",
  "The application's label dictionary: a value is a template string with `{name}` or a function, as in `GridLabels`; labels with `count` also have word-form keys `<key>_<form>`; owner labels use `<owner>.<key>` keys (ADR 0182, §8).":
    'Словарь приложения. Значение — шаблон с `{name}` или функция, как в `GridLabels`. Для подписей с `count` доступны формы `<key>_<form>`, для подписей владельцев — ключи `<owner>.<key>` (ADR 0182, §8).',
  'Server lookups are scoped to a row only when editing.':
    'Серверные справочники привязаны к строке только при редактировании.',
  "Narrows a slice. `table` is the table instance or `null` (not created yet). Returns the same value when there is nothing to narrow; `undefined` means it can't be computed without a table. The core compares a result from the same value by fields: a value whose meaning isn't in its fields (proxies, symbols) must be one object per stored value (ADR 0171, §1).":
    'Уточняет часть состояния. В `table` передаётся экземпляр таблицы или `null` до её создания. Если уточнение не нужно, верните исходное значение. `undefined` означает, что требуется таблица. Ядро сравнивает результаты для одного значения по полям. Для прокси и значений с символьными ключами сохраняйте один экземпляр на каждое хранимое значение (ADR 0171, §1).',
  "Column value options (ADR 0048, §1): the column's lookup defines the source. A value's label is looked up in order: `options` → `getOptionLabel` → the cache of options loaded by a lookup filter → the value itself as a string. Shared by cell rendering, quick search, export and the filter, so plugins don't import each other.":
    'Источник вариантов задаёт справочник колонки (ADR 0048, §1). Подпись ищется по порядку в `options`, через `getOptionLabel`, в кеше фильтра справочника и наконец в строковом представлении значения. Общий механизм используют ячейки, быстрый поиск, экспорт и фильтр без взаимных импортов плагинов.',
  'Kind of pending operation — the `table.cancelPending` filter.':
    'Вид выполняемой операции для фильтра `table.cancelPending`.',
  'Plugin check: the inert reason, or `undefined` when the plugin works.':
    'Результат проверки плагина. Причина бездействия или `undefined`, если плагин работает.',
  'Why an attached plugin currently does nothing.':
    'Причина бездействия подключённого плагина.',
  'Contribution to navigation keys (ADR 0170, §4).':
    'Расширение клавиатурной навигации (ADR 0170, §4).',
  'Bindings that depend on the platform or enabled capabilities of this grid.':
    'Сочетания клавиш, зависящие от платформы или включённых возможностей таблицы.',
  'The active cell changed from the keyboard.':
    'Активная ячейка изменилась с клавиатуры.',
  'A key before the active cell moves; `true` means the plugin handled it.':
    'Нажатие перед перемещением активной ячейки. Значение `true` означает, что плагин обработал событие.',
  'Shortcuts for the key summary (ADR 0232, KX18).':
    'Сочетания клавиш для справки (ADR 0232, KX18).',
  "A plugin's declarative slot. The core collects slots reactively from active plugins, so a button appears and disappears with its plugin.":
    'Декларативный слот плагина. Ядро отслеживает слоты активных плагинов, поэтому кнопка появляется и исчезает вместе с плагином.',
  "A slot in `definePlugin`: the component gets its slot's context and the plugin's channels, typed from `hooks`/`state` of the same call. A component expecting another channel type isn't assignable — a compile error in the `definePlugin` call (DP7).":
    'Слот в `definePlugin`. Компонент получает контекст слота и каналы плагина, типы которых выводятся из `hooks`/`state` того же вызова. Несовместимый тип канала вызывает ошибку компиляции в `definePlugin` (DP7).',
  'An action in a ROW actions slot.': 'Действие в слоте действий строки.',
  "Transaction result: applied, the window was requested again (server), the branch is missing, or it can't be applied — in client mode without `onDataChange`.":
    'Результат транзакции. Изменения применены, окно повторно запрошено на сервере, ветка отсутствует или применение невозможно в клиентском режиме без `onDataChange`.',
  'Metadata attached to a service column when the grid inserts it.':
    'Метаданные, которые таблица добавляет при вставке служебной колонки.',
  'Hidden header label of a service column — a label of its owner (ADR 0182, §8).':
    'Скрытая подпись заголовка служебной колонки из словаря владельца (ADR 0182, §8).',
  "Whether the column is needed. `table` is the instance with current data or `null`; `undefined` means it can't be computed without a table. Looks only at the source data, the plugin's arguments and the fold of the set, not at the view (SC2).":
    'Определяет необходимость колонки. В `table` передаётся экземпляр с текущими данными или `null`. Ответ `undefined` означает, что требуется таблица. Учитываются исходные данные, аргументы плагина и результат объединения набора без учёта представления (SC2).',
  'Declarative commands belong to headers and rows. Use component slots for cells.':
    'Декларативные команды доступны для заголовков и строк. Для ячеек используйте слоты компонентов.',
  'Props of a status bar component — like the toolbar, the whole table.':
    'Свойства компонента строки состояния. Как и панель инструментов, он получает всю таблицу.',
  'Ids of built-in reasons; plugins add their own.':
    'Идентификаторы встроенных причин. Плагины добавляют собственные.',
  'Per-grid component overrides. Omitted roles use their fallback components.':
    'Подмены компонентов для одной таблицы. Для пропущенных ролей используются стандартные компоненты.',
  "Defaults for columns that don't set their own: sizes extend the defaults (`minSize` 48, `maxSize` 750), `aggregationScope` — tree rows in aggregates (ADR 0229).":
    'Настройки колонок без индивидуальных значений. Размеры дополняют стандартные ограничения (`minSize` 48, `maxSize` 750). Параметр `aggregationScope` определяет участие строк дерева в агрегатах (ADR 0229).',
  'Callbacks for column slices (passed to v9 options as is).':
    'Обработчики состояния колонок передаются в параметры v9 без изменений.',
  "Column slices (ADR 0120, §4). A plugin's slice goes in its factory's arguments: `columnSorting({ sorting, onSortingChange })`.":
    'Состояние колонок (ADR 0120, §4). Состояние плагина передаётся в аргументах фабрики, например `columnSorting({ sorting, onSortingChange })`.',
  "Public destinations handled by the table's mounted widget presentations.":
    'Публичные цели переходов, которые обрабатывают смонтированные виджеты таблицы.',
  'English labels — the sample dictionary for the application (ADR 0132, §7). A key without a suffix is the "other" plural form and the fallback for languages with other forms.':
    'Английские подписи для примера словаря приложения (ADR 0132, §7). Ключ без суффикса задаёт форму «other» и служит запасным вариантом для других языков.',
  'Grid toolbar with one tab stop. Return it from the DataGrid toolbar component.':
    'Панель инструментов с одной остановкой Tab. Верните её из компонента панели DataGrid.',
  'Place a custom action beside or instead of a cell value using a component slot.':
    'Размещает действие рядом со значением ячейки или вместо него через слот компонента.',
  "Declares an owner's labels: `T` is the labels type, `defaults` are English template strings with `{name}` and `_<form>` word forms, `params` are the parameter names of function labels in order. Only labels with a `count` parameter accept plural defaults such as `items_one`. Use `as const` when declaring the names separately.":
    'Объявляет подписи владельца. `T` задаёт тип подписей, `defaults` — английские шаблоны с `{name}` и формами `_<form>`, `params` — имена параметров функций по порядку. Только подписи с параметром `count` допускают формы вроде `items_one`. При отдельном объявлении имён используйте `as const`.',
  "Read the current grid's core and enabled-plugin shortcut definitions (ADR 0232).":
    'Возвращает сочетания клавиш ядра и включённых плагинов таблицы (ADR 0232).',
  'The first load is in progress: the grid and slot components show a skeleton (ADR 0060, SL21). A failure without rows takes precedence — the error stub replaces the skeleton (ADR 0096, LE9).':
    'Идёт первая загрузка. Таблица и компоненты слотов показывают скелетон (ADR 0060, SL21). При ошибке без строк вместо скелетона появляется заглушка ошибки (ADR 0096, LE9).',
  "Reads a plugin's hooks slice live from the shared `table.getHooks()` channel by its scope (= `id`). The only controlled cast is here; the component gets the slice as a typed prop.":
    'Получает актуальные хуки плагина из общего канала `table.getHooks()` по области плагина (`id`). Приведение типа выполняется здесь, компонент получает типизированное свойство.',
  "Outcome of an action's async result — a separate `<action>Resolved` or `<action>Rejected` action with `cause`: the given action or the last action of this task. A synchronous result produces no outcome.":
    'Итог асинхронного действия передаётся отдельным действием `<action>Resolved` или `<action>Rejected`. Поле `cause` содержит указанное или последнее действие задачи. У синхронного результата такого события нет.',
  'Source from a browser event: a key is `keyboard`; pressing a button from the keyboard gives a `click` with `detail: 0`; other events are `pointer`; no event means `api`.':
    'Определяет источник события. Клавиша даёт `keyboard`, активация кнопки с клавиатуры — `click` с `detail: 0`. Другие события дают `pointer`, отсутствие события — `api`.',
  "Dictionary keys that neither the core nor the `sets` have. With `allLabelSets` it checks the application's whole dictionary (ADR 0182, §9).":
    'Ключи словаря, которых нет в ядре и `sets`. С `allLabelSets` проверяется весь словарь приложения (ADR 0182, §9).',
  'A cell value failure — re-renders only that cell (ADR 0177, §5).':
    'Ошибка значения ячейки. Повторно отображается только эта ячейка (ADR 0177, §5).',
  'Returns the owner of the pending indicator, or undefined when idle.':
    'Возвращает владельца индикатора ожидания или undefined, когда операция не выполняется.',
  "Read the current grid's labels, including plugin labels and application overrides.":
    'Возвращает подписи таблицы с учётом плагинов и переопределений приложения.',
  'A `refreshOn` predicate at render time (ADR 0193, RP1): `read` is called during render and after each new version; the component re-renders only when the answer changes (`Object.is`).':
    'Предикат `refreshOn` при отображении (ADR 0193, RP1). Функция `read` вызывается при рендеринге и после каждой новой версии. Компонент обновляется только при изменении результата по `Object.is`.',
  'Subscribes to ONE state slice (`table.atoms[key]`). The component re-renders only when this slice changes.':
    'Подписывает компонент на одну часть состояния (`table.atoms[key]`). Компонент обновляется только при её изменении.',
  'Subscribes to a projection of the shared table store. Arrays and plain records are compared shallowly. Return stable references for class instances, dates and collections, or select a primitive such as a count. Update values immutably.':
    'Подписывает компонент на выборку из общего хранилища таблицы. Массивы и простые объекты сравниваются поверхностно. Для экземпляров классов, дат и коллекций возвращайте стабильные ссылки или выбирайте примитив, например количество. Обновляйте значения иммутабельно.',
  'Resolve a role in the nearest grid, including its React portals. Use the supplied fallback when the role is absent.':
    'Находит роль в ближайшей таблице, включая её React-порталы. Если роль отсутствует, используется переданный запасной компонент.',
  'Read the visible plugin sections in grid order and subscribe to their declared state slices, including those of currently hidden sections.':
    'Возвращает видимые разделы плагинов в порядке таблицы и подписывается на объявленные части состояния всех разделов, включая скрытые.',
  "The current grid's view settings trigger, when sections are registered.":
    'Кнопка настроек представления текущей таблицы при наличии зарегистрированных разделов.',
}
