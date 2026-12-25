export const plugins: Record<string, string> = {
  "The value changed from outside during the edit: `'commit'` (default) — save and pass `original`/`current` to `onCellEdit`; `'block'` — don't save, end with `conflict`.":
    "Если значение изменилось извне во время редактирования, режим `'commit'` (по умолчанию) сохраняет правку и передаёт `original` и `current` в `onCellEdit`. Режим `'block'` завершает редактирование без сохранения с причиной `conflict`.",
  'The edit ended without saving: Escape, or disallowed on the fly (ADR 0040).':
    'Редактирование завершилось без сохранения по Escape или из-за отзыва разрешения (ADR 0040).',
  "Saving (ADR 0178, §5): `'auto'` (default) — a finished edit goes to `onCellEdit`; `'manual'` — it becomes a cell draft, saved by the `onCommitEdits` batch.":
    "Сохранение (ADR 0178, §5). В режиме `'auto'` (по умолчанию) завершённая правка передаётся в `onCellEdit`. В режиме `'manual'` она становится черновиком ячейки для пакетного сохранения через `onCommitEdits`.",
  'Typing pause before the lookup request in the options editor, ms (ADR 0175, ED18).':
    'Пауза ввода перед запросом к справочнику в редакторе вариантов, мс (ADR 0175, ED18).',
  "Error text for a value, or `null`/`undefined` if it's valid. The value is in the column type, `text` is the typed text.":
    'Текст ошибки значения или `null` либо `undefined` для корректного значения. Значение имеет тип колонки, `text` содержит введённый текст.',
  'Action: change the edit draft': 'Изменение черновика правки.',
  'Cell write actions (ADR 0219, §8)':
    'Действия записи в ячейки (ADR 0219, §8).',
  'Action: revert a new or removed row':
    'Откат добавления или удаления строки.',
  'Action: toggle a boolean value with a key':
    'Переключение логического значения клавишей.',
  'Action: the value failed validation': 'Значение не прошло проверку.',
  'Announcement that a cell save failed (`column` is the column name)':
    'Объявление об ошибке сохранения ячейки. Поле `column` содержит название колонки.',
  "Announcement: the operation's batch was not saved":
    'Объявление о несохранённом пакете изменений.',
  'Part of the announcement: cells with errors':
    'Часть объявления о ячейках с ошибками.',
  "Announcement: the operation's batch was saved":
    'Объявление о сохранении пакета изменений.',
  'Part of the announcement: read-only cells skipped':
    'Часть объявления о пропущенных ячейках только для чтения.',
  'Announcement of a write operation (`name` — the action, `count` — cells written)':
    'Объявление об операции записи. В `name` передаётся действие, в `count` — число записанных ячеек.',
  'Apply outcome: the whole request failed':
    'Результат применения — сбой всего запроса.',
  'Apply outcome: the server refused all edits':
    'Результат применения — сервер отклонил все изменения.',
  'Apply outcome: part was refused — how many were saved out of the total':
    'При частичном отказе показывает количество сохранённых изменений из общего числа.',
  'Action of the partial-outcome alert without a log: apply the unsaved changes again':
    'Повторное применение несохранённых изменений из уведомления о частичном отказе при отсутствии журнала.',
  'Apply outcome (ADR 0227, §1) — alert and announcement: everything was saved':
    'Уведомление и объявление об успешном сохранении всех изменений (ADR 0227, §1).',
  'Action of the partial-outcome alert: open the failure log':
    'Открытие журнала ошибок из уведомления о частичном отказе.',
  'Mark of an unsaved cell value: name and the "was, now" reason.':
    'Имя метки несохранённого значения ячейки и пояснение «Было / Стало».',
  'Draft kind of a cell value in the unsaved-changes panel (ADR 0178, §5).':
    'Вид черновика значения ячейки на панели несохранённых изменений (ADR 0178, §5).',
  'Revert an unsaved cell value.': 'Откат несохранённого значения ячейки.',
  'Tooltip and accessible name of the cell edit button (`cellEditing`)':
    'Подсказка и доступное имя кнопки редактирования ячейки (`cellEditing`).',
  'Accessible name of the built-in cell editor field (`column` is the column name)':
    'Доступное имя поля встроенного редактора ячейки. Поле `column` содержит название колонки.',
  'Item of a search field that clears the cell value (ADR 0175, ED8)':
    'Пункт поискового поля для очистки ячейки (ADR 0175, ED8).',
  'Why an edit was rejected: the value changed during the edit (ADR 0175, ED22)':
    'Отказ в сохранении из-за изменения значения во время редактирования (ADR 0175, ED22).',
  'Edit field buttons on touch: save like Enter and cancel like Escape (ADR 0231, §8)':
    'Сенсорные кнопки редактора для сохранения по аналогии с Enter и отмены по аналогии с Escape (ADR 0231, §8).',
  'Edit field error: the input is not a number (ADR 0175, ED4)':
    'Ошибка редактора при вводе нечислового значения (ADR 0175, ED4).',
  "Edit field error: the input doesn't parse into the column type (ADR 0175, ED2)":
    'Ошибка преобразования ввода к типу колонки (ADR 0175, ED2).',
  'Cell editor: lookup options are loading':
    'Загрузка вариантов справочника в редакторе ячейки.',
  'Cell editor: no options': 'Отсутствие вариантов в редакторе ячейки.',
  'Cell editor: lookup options failed to load':
    'Ошибка загрузки вариантов справочника в редакторе ячейки.',
  'Cell editor: retry loading options':
    'Повторная загрузка вариантов в редакторе ячейки.',
  'Option search in the cell editor (ADR 0175, ED19)':
    'Поиск вариантов в редакторе ячейки (ADR 0175, ED19).',
  'Rows before saving (ADR 0178, §7): kinds in the panel and revert in the actions column.':
    'Несохранённые строки (ADR 0178, §7). Виды в панели и откат в колонке действий.',
  'Summary of a new row in the panel: the first values and how many more (DR43).':
    'Сводка новой строки в панели с первыми значениями и количеством остальных (DR43).',
  "Why writing text was refused: it didn't parse for the type or failed validation":
    'Причина отказа в записи текста — несовместимость с типом или ошибка проверки.',
  'Whether to show the edit button for a cell context (always by default).':
    'Условие показа кнопки редактирования по контексту ячейки. По умолчанию видна всегда.',
  'Edit state controlled by the application: the open edit (`active`) and cells waiting for the server (ADR 0028, CE6; ADR 0171, §4).':
    'Управляемое приложением состояние редактирования включает открытую правку (`active`) и ячейки, ожидающие ответа сервера (ADR 0028, CE6 и ADR 0171, §4).',
  "Custom cell editor; the column's and its type's `editor` take precedence, otherwise the built-in one for the type.":
    'Пользовательский редактор ячейки. Приоритет имеют настройки `editor` колонки и её типа. Запасной вариант — встроенный редактор типа.',
  "Edit state at mount, when the application doesn't control it (EF10).":
    'Начальное состояние редактирования при внутреннем управлении (EF10).',
  'Commits a new cell value (a factory argument); read live.':
    'Подтверждает новое значение ячейки. Используется актуальный аргумент фабрики.',
  'Saves a batch of cell drafts in one call (ADR 0178, §5).':
    'Сохраняет пакет черновиков ячеек одним вызовом (ADR 0178, §5).',
  'The value changed from outside during the edit: save it (default) or not.':
    'Сохранять ли правку при внешнем изменении значения во время редактирования. По умолчанию сохраняется.',
  'The edit ended without saving; receives the reason and the draft (ADR 0040).':
    'При завершении редактирования без сохранения получает причину и черновик (ADR 0040).',
  'The edit state changed — open, draft input, close, server answer.':
    'Состояние редактирования изменилось при открытии, вводе, закрытии или ответе сервера.',
  "`'manual'` — a finished edit becomes a draft, saved by a batch (ADR 0178, §5).":
    "При `'manual'` завершённая правка становится черновиком для пакетного сохранения (ADR 0178, §5).",
  'Typing pause before the `loadOptions` lookup request in the editor, ms; without it — on every keystroke.':
    'Пауза ввода перед запросом `loadOptions` в редакторе, мс. По умолчанию запрос отправляется при каждом нажатии клавиши.',
  'Validates the value in the column type before committing: an error text blocks the commit.':
    'Проверяет значение в типе колонки перед подтверждением. Текст ошибки блокирует подтверждение.',
  "The plugin's slice: the active edit, submitted cells by cell key, and pending batches.":
    'Состояние плагина включает активную правку, отправленные ячейки по ключам и ожидающие пакеты.',
  'Outcome of the last draft apply, until the alert is closed (ADR 0227, §1).':
    'Результат последнего применения черновиков до закрытия уведомления (ADR 0227, §1).',
  'What a cell editor receives (ADR 0175, §3).':
    'Параметры редактора ячейки (ADR 0175, §3).',
  'Saves a value in the column type.': 'Сохраняет значение в типе колонки.',
  "Saves the typed text: the column type parses it; if it doesn't parse — a field error.":
    'Сохраняет введённый текст после разбора по типу колонки. При неудаче показывает ошибку поля.',
  'Error text from `validate` or parsing; the field gets `aria-invalid` and the linked error text.':
    'Текст ошибки из `validate` или разбора ввода. Поле получает `aria-invalid` и связь с текстом ошибки.',
  'Accessible name of the field (`localization.editCellValue` with the column name).':
    'Доступное имя поля из `localization.editCellValue` с названием колонки.',
  'Reports a draft in the column type: it lives in the slice and goes to `onEditCancel`.':
    'Передаёт черновик в типе колонки. Он хранится в состоянии и передаётся в `onEditCancel`.',
  'Reports the typed text.': 'Передаёт введённый текст.',
  "Draft as text: at the start — the value in the table's language.":
    'Текст черновика. В начале редактирования содержит значение на языке таблицы.',
  'Draft in the column type: at the start — the cell value; survives scrolling.':
    'Черновик в типе колонки. Изначально равен значению ячейки, сохраняется при прокрутке.',
  "The `cellErrors` hook: a cell's error text, or `undefined` — no error.":
    'Хук `cellErrors` возвращает текст ошибки ячейки или `undefined` при отсутствии ошибки.',
  'Error text of a cell by its context, or `undefined`; read live.':
    'Актуальный текст ошибки по контексту ячейки или `undefined`.',
  'Which pointers show the selection corner handle (ADR 0198). Both by default.':
    'Устройства ввода, для которых виден угловой маркер выделения (ADR 0198). По умолчанию оба вида.',
  "Fill axes. `'xy'` by default.": "Оси заполнения. По умолчанию `'xy'`.",
  'Custom value of a fill cell; `ctx.skip` leaves the cell as is.':
    'Пользовательское значение для заполнения ячейки. При `ctx.skip` ячейка не изменяется.',
  "What dragging the square does (ADR 0219, §4): `'range'` changes the range, `'fill'` drags values into cells. `'range'` by default; the finger circles always change the range.":
    "Поведение квадратного маркера при перетаскивании (ADR 0219, §4). Режим `'range'` меняет диапазон, `'fill'` переносит значения в ячейки. По умолчанию `'range'`. Круглые сенсорные маркеры всегда меняют диапазон.",
  'Mouse, touchpad, stylus: a square in the bottom-right corner.':
    'Квадрат в правом нижнем углу для мыши, тачпада и пера.',
  'Finger: circles in opposite corners.':
    'Круги в противоположных углах для управления пальцем.',
  'Action: extend the selection': 'Расширение выделения.',
  'Action: drag a value with the handle (WR16)':
    'Перетаскивание значения маркером (WR16).',
  'Action: change the range with the corner handle (ADR 0198)':
    'Изменение диапазона угловым маркером (ADR 0198).',
  'Action: select cells': 'Выделение ячеек.',
  'Announcement of copying the selection (`cells` is the cell count)':
    'Объявление о копировании выделения. В `cells` передаётся число ячеек.',
  'Announcement of a pending copy: selection rows are loading (ADR 0146)':
    'Объявление об ожидании копирования при загрузке выделенных строк (ADR 0146).',
  'Announcement: only part of the clipboard rows was pasted — the table ended (WR8)':
    'Объявление о частичной вставке строк из буфера при достижении конца таблицы (WR8).',
  'The "Copy" item (context menu / selection actions)':
    'Пункт «Копировать» в контекстном меню или действиях выделения.',
  "Copy refused: the browser didn't allow writing to the clipboard (ADR 0146)":
    'Копирование отклонено из-за запрета браузера на запись в буфер обмена (ADR 0146).',
  'Copy refused: more selection rows than the `maxCopyRows` limit (ADR 0146)':
    'Копирование отклонено из-за превышения лимита выделенных строк `maxCopyRows` (ADR 0146).',
  'The "Fill down" and "Fill right" items (WR19)':
    'Пункты «Заполнить вниз» и «Заполнить вправо» (WR19).',
  'The "Paste", "Cut", "Clear" items (ADR 0219, WR17)':
    'Пункты «Вставить», «Вырезать» и «Очистить» (ADR 0219, WR17).',
  '"Paste" from the menu refused: the browser didn\'t allow reading the clipboard':
    'Вставка из меню отклонена из-за запрета браузера на чтение буфера обмена.',
  'Write refused in the server row model: more target rows than the `maxCopyRows` limit (ADR 0219, WR28)':
    'Запись в серверной модели отклонена из-за превышения лимита целевых строк `maxCopyRows` (ADR 0219, WR28).',
  'Narrows selection; service columns (actions) are never selectable, whatever the predicate.':
    'Ограничивает выделение. Служебные колонки действий недоступны для выделения независимо от предиката.',
  'Selection ranges set by the application; without it the grid keeps the slice.':
    'Диапазоны выделения под управлением приложения. По умолчанию состояние хранит таблица.',
  'Drag to select with the mouse. `true` by default.':
    'Выделение перетаскиванием мыши. По умолчанию `true`.',
  '`false` — the plugin is present but inert (present-but-disabled).':
    'При `false` плагин подключён, но неактивен.',
  'Corner handle of the active range, used to stretch the range (ADR 0198). `false` — no handle. For mouse and finger by default.':
    'Угловой маркер растягивания активного диапазона (ADR 0198). При `false` скрыт. По умолчанию доступен для мыши и пальца.',
  "Copy doesn't put more selection rows than this into the clipboard. 10,000 by default.":
    'Максимальное число выделенных строк для копирования в буфер обмена. По умолчанию 10 000.',
  'Ctrl/Cmd adds or subtracts a separate rectangle. `true` by default.':
    'Ctrl/Cmd добавляет или исключает отдельный прямоугольник. По умолчанию `true`.',
  'Custom clipboard parsing on paste; takes precedence over the custom format and text.':
    'Пользовательский разбор вставляемых данных имеет приоритет над собственным форматом и текстом.',
  'Paste from the clipboard, cut and clear of the selection (ADR 0219): they write through the editing plugin. `false` — none of them. `true` by default.':
    'Вставка, вырезание и очистка выделения через плагин редактирования (ADR 0219). Значение `false` отключает все три операции. По умолчанию `true`.',
  'Shift extends a rectangular range. `true` by default.':
    'Shift расширяет прямоугольный диапазон. По умолчанию `true`.',
  'A cell for the selectability predicate — a subset of the TanStack v9 cell.':
    'Часть свойств ячейки TanStack v9 для проверки возможности выделения.',
  'A selection range: corner row indexes and their `id`s where the row is known (ADR 0180, §1).':
    'Диапазон выделения включает индексы крайних строк и их `id` для известных строк (ADR 0180, §1).',
  'How the range changes the ranges before it; `include` by default.':
    'Способ применения диапазона к предыдущим диапазонам. По умолчанию `include`.',
  'Result of a write operation (ADR 0222, §2): what was saved and what was rejected. `\'edit\'` is a cell edit in the editor. `draft` means it was written as drafts in "Apply" mode, without the server; `cancelled` means waiting was stopped, the result is unknown.':
    "Результат записи (ADR 0222, §2) содержит сохранённые и отклонённые изменения. Значение `'edit'` обозначает правку в редакторе, `draft` — запись в черновики без обращения к серверу в режиме «Применить», `cancelled` — прекращение ожидания с неизвестным результатом.",
  '"Apply" saved this many changes (ADR 0222, §14); set for source `\'apply\'`.':
    "Число изменений, сохранённых командой «Применить» (ADR 0222, §14). Задаётся для источника `'apply'`.",
  'The move was rejected (§13).': 'Перемещение отклонено (§13).',
  'The row move; absent on refusal, see `failed`.':
    'Перемещение строки. При отказе отсутствует, см. `failed`.',
  'Rows before saving: added and removed (§13).':
    'Добавленные и удалённые строки до сохранения (§13).',
  'The executor confirmed that cell keys in the write are distinct.':
    'Исполнитель подтвердил уникальность ключей записываемых ячеек.',
  "Functions the user chooses from in the column summary; take precedence over the type's list (SU3).":
    'Список функций сводки колонки для выбора пользователем. Имеет приоритет над списком типа (SU3).',
  "A custom summary function: a TanStack definition and the application's label (ADR 0230, §2).":
    'Пользовательская функция сводки объединяет определение TanStack и подпись приложения (ADR 0230, §2).',
  'Value over the rows of a group or the whole table.':
    'Значение по строкам группы или всей таблицы.',
  "Column types whose list includes the function automatically; without them — only where it's named.":
    'Типы колонок, автоматически включающие функцию в список. По умолчанию доступна только при явном указании.',
  'Label in the menu, at the total and in "View settings" — the application\'s text.':
    'Подпись приложения в меню, у итога и в настройках представления.',
  'Row count': 'Количество строк.',
  '"From — to" range': 'Диапазон «От — до».',
  Maximum: 'Максимум.',
  Average: 'Среднее арифметическое.',
  Median: 'Медиана.',
  Minimum: 'Минимум.',
  'The "no function" item: the total and group values are empty':
    'Пункт «Без функции» оставляет итог и значения групп пустыми.',
  'Remove a column\'s summary in "View settings"':
    'Убрать сводку колонки в настройках представления.',
  'Reset the summary of all columns in "View settings"':
    'Сбросить сводки всех колонок в настройках представления.',
  Sum: 'Сумма.',
  'Column menu item, "View settings" section and action':
    'Пункт меню колонки, раздел настроек представления и действие.',
  'List of distinct values': 'Список уникальных значений.',
  'Number of distinct values': 'Число уникальных значений.',
  "Whether a column's summary can be changed; `false` — no item (SU6).":
    'Можно ли менять сводку колонки. При `false` пункт скрыт (SU6).',
  'Function choice set by the application; without it the grid keeps the slice.':
    'Выбор функции под управлением приложения. По умолчанию состояние хранит таблица.',
  "`false` disables the plugin: the columns' own functions apply.":
    'При `false` плагин отключён и применяются собственные функции колонок.',
  'Custom functions by name; the name is sent to the server like built-in names.':
    'Пользовательские функции по имени. Имя передаётся серверу так же, как у встроенных функций.',
  'A server refusal reverts the choice (true by default); `false` — the new choice stays (ADR 0116).':
    'Откат выбора при отказе сервера включён по умолчанию. При `false` новый выбор сохраняется (ADR 0116).',
  'The drag ended without reordering (ADR 0040, §1).':
    'Перетаскивание завершено без изменения порядка (ADR 0040, §1).',
  'A column was moved; a promise shows pending on the handle, a rejection returns the column to its previous neighbors (ADR 0114).':
    'Колонка перемещена. Промис включает ожидание на ручке. При отклонении колонка возвращается к прежним соседям (ADR 0114).',
  'The moved node — a leaf or a group (ADR 0052).':
    'Перемещённый узел — конечная колонка или группа (ADR 0052).',
  'The new leaf order.': 'Новый порядок конечных колонок.',
  'Index among draggable leaves; for a group — that of its first leaf.':
    'Индекс среди перемещаемых конечных колонок. Для группы используется индекс первой из них.',
  'Action: cancel a column move': 'Отмена перемещения колонки.',
  'Action: drop a column': 'Завершение перетаскивания колонки.',
  'Action: a column handle menu item': 'Выбор пункта меню ручки колонки.',
  'Announcement that a column move was refused':
    'Объявление об отказе в перемещении колонки.',
  'Accessible names of drag handles — the reorder menu buttons':
    'Доступные имена ручек перетаскивания, открывающих меню изменения порядка.',
  'Refusal text of a column move when the server sent none (ADR 0114)':
    'Текст отказа в перемещении колонки при отсутствии сообщения сервера (ADR 0114).',
  'Column handle menu items': 'Пункты меню ручки колонки.',
  'The drag was cancelled: Escape, a drop outside, disallowed on the fly, the column went away (ADR 0040).':
    'Перетаскивание отменено по Escape, при отпускании вне цели, отзыве разрешения или исчезновении колонки (ADR 0040).',
  'Revert the move when the `onColumnDragEnd` promise rejects; `true` by default. `false` — the client keeps the new order, a mismatch with the server is allowed (ADR 0114).':
    'Откат перемещения при отклонении промиса `onColumnDragEnd`. По умолчанию `true`. При `false` клиент сохраняет новый порядок, даже если он отличается от серверного (ADR 0114).',
  'Action: remove all filters': 'Снятие всех фильтров.',
  'Action: remove a column filter': 'Снятие фильтра колонки.',
  'Action: set column filters': 'Настройка фильтров колонок.',
  'A filter draft that removes the condition.':
    'Черновик фильтра, снимающий условие.',
  "Filter button in the header and the filter panel's label (`columnFiltering`)":
    'Кнопка фильтра в заголовке и подпись панели фильтра (`columnFiltering`).',
  'Accessible name of the filter button when the column filter is active':
    'Доступное имя кнопки при активном фильтре колонки.',
  'Boolean filter: no filter': 'Отсутствие фильтра для логического значения.',
  'Option filter (ADR 0048): conditions, listbox, lookup loading':
    'Условия, список и загрузка справочника в фильтре по вариантам (ADR 0048).',
  'Filter panel button in server mode: submit the condition (ADR 0154)':
    'Кнопка отправки условия в серверном режиме (ADR 0154).',
  'Condition select in the filter panel': 'Выбор условия в панели фильтра.',
  'Lower bound of the "between" condition': 'Нижняя граница условия «Между».',
  "Number field error: the input doesn't parse as a number":
    'Ошибка числового поля при невозможности распознать число.',
  'Button that clears the column filter': 'Кнопка очистки фильтра колонки.',
  'Filter summary button in the toolbar: tooltip and accessible name — with no active filters, with active ones (`count`) and with active ones on hidden columns (`hidden`)':
    'Подсказка и доступное имя кнопки сводки фильтров на панели инструментов без фильтров, с активными фильтрами (`count`) и с фильтрами скрытых колонок (`hidden`).',
  'Upper bound of the "between" condition': 'Верхняя граница условия «Между».',
  'Value field in the filter panel': 'Поле значения в панели фильтра.',
  'Button that clears one filter in the summary':
    'Кнопка очистки одного фильтра в сводке.',
  'Filter of a hidden column — in the accessible name of its item':
    'Обозначение фильтра скрытой колонки в доступном имени пункта.',
  'Transform kind in the list of the "Columns" menu (ADR 0204)':
    'Вид преобразования в списке меню «Колонки» (ADR 0204).',
  'Multi-sort fine-tuning.':
    'Дополнительные настройки сортировки по нескольким колонкам.',
  "Gesture that adds a column to the sort. `'shift'` (default) is the standard Shift+click; a custom function is any predicate (for example, touch `() => true`).":
    "Жест добавления колонки к сортировке. По умолчанию `'shift'` означает щелчок с Shift. Можно задать предикат, например `() => true` для сенсорного ввода.",
  'Maximum number of columns sorted at once (no limit by default).':
    'Максимальное число одновременно сортируемых колонок. По умолчанию без ограничений.',
  'Hooks slice of the columnPinning plugin + pinning sides.':
    'Хуки плагина columnPinning и стороны закрепления.',
  'Tooltip of the menu for choosing a pinning side':
    'Подсказка меню выбора стороны закрепления.',
  'Tooltip of the pin column button': 'Подсказка кнопки закрепления колонки.',
  'Menu item / toggle "pin left"':
    'Пункт меню или переключатель «Закрепить слева».',
  'Menu item / toggle "pin right"':
    'Пункт меню или переключатель «Закрепить справа».',
  'Tooltip of the unpin column button': 'Подсказка кнопки открепления колонки.',
  'Reorder-out mode: pin any unit under a nested header.':
    'Режим вывода из группы позволяет закрепить любой элемент под вложенным заголовком.',
  'Pinning business callback (a factory argument); read live.':
    'Актуальный обработчик закрепления из аргументов фабрики.',
  'The resize ended without a result (ADR 0040, §1).':
    'Изменение размера завершено без результата (ADR 0040, §1).',
  'Action: cancel a resize drag': 'Отмена изменения ширины перетаскиванием.',
  'Autofit width to content (ADR 0217): handle menu and kebab items':
    'Пункты подбора ширины по содержимому в меню ручки и меню «Ещё» (ADR 0217).',
  'Width grip menu: menu name and items':
    'Название и пункты меню ручки изменения ширины.',
  'Accessible name of the column resize handle (`role="separator"`)':
    'Доступное имя ручки изменения ширины колонки (`role="separator"`).',
  'Fit columns to content when data arrives and on every new `data` reference, except columns the user resized (ADR 0217, §2).':
    'Подгонять ширину колонок под содержимое при поступлении данных и каждой смене ссылки `data`, кроме колонок, ширину которых пользователь задал вручную (ADR 0217, §2).',
  'The resize was cancelled: Escape, disallowed on the fly, the column went away (ADR 0040).':
    'Изменение ширины отменено клавишей Escape, из-за нового запрета или удаления колонки (ADR 0040).',
  'Business callback at the end of a resize (a factory argument); read live.':
    'Обработчик завершения изменения ширины из аргументов фабрики. Используется актуальная версия.',
  "The user changed a column's sort. In server mode a promise is the data request for it: the grid waits, a rejection reverts the sort (ADR 0116).":
    'Пользователь изменил сортировку колонки. В серверном режиме таблица ждёт выполнения промиса запроса данных и при отказе восстанавливает сортировку (ADR 0116).',
  'Action: sort a column': 'Действие сортировки колонки.',
  'Column menu item: the next multi-sort level (ADR 0231, §7)':
    'Пункт меню колонки для добавления следующего уровня сортировки (ADR 0231, §7).',
  'Tooltip "clear sorting"': 'Подсказка «Сбросить сортировку».',
  "Remove a column's sort level in the summary":
    'Удаление уровня сортировки колонки в сводке.',
  'Clear all sorting in the summary': 'Сброс всей сортировки в сводке.',
  'Tooltip "sort ascending"': 'Подсказка «По возрастанию».',
  'Tooltip "sort descending"': 'Подсказка «По убыванию».',
  'Sort summary button in the toolbar and its popover title (ADR 0204, §5)':
    'Кнопка сводки сортировки на панели инструментов и заголовок её всплывающей панели (ADR 0204, §5).',
  "Accessible name of a column's priority in multi-sort (`position` of `total`, 1-based). It goes into the button's `aria-label` — screen readers don't read the numeric priority badge, so the sort order is spoken here.":
    'Доступное имя приоритета колонки при сортировке по нескольким колонкам (`position` из `total`, отсчёт с единицы). Входит в `aria-label` кнопки, поскольку экранные дикторы пропускают число на значке приоритета.',
  'Ascending sort of a hidden column — in the accessible name of its item':
    'Сортировка скрытой колонки по возрастанию в доступном имени пункта.',
  'The same, descending':
    'Сортировка скрытой колонки по убыванию в доступном имени пункта.',
  'Sort priority of a hidden column (`position` of `total`)':
    'Приоритет сортировки скрытой колонки (`position` из `total`).',
  'Multi-sort: `true`/`undefined` — no limit; `false` — one column; `{ max }` — no more than `max` columns in the slice.':
    'При `true` или `undefined` число колонок не ограничено, при `false` доступна одна колонка, при `{ max }` в срез входит до `max` колонок.',
  'Sort order set by the application; without it the grid keeps the slice.':
    'Порядок сортировки от приложения. Если он не задан, срез хранит таблица.',
  'Multi-sort: `true`/`undefined` — Shift+click; `false` — off; an object — fine-tuned.':
    'При `true` или `undefined` сортировка по нескольким колонкам включается через Shift+щелчок. Значение `false` отключает её, объект задаёт параметры.',
  'Sorting business callback (a factory argument); read live.':
    'Обработчик сортировки из аргументов фабрики. Используется актуальная версия.',
  'Allow removing the sort with a third click (true by default).':
    'Разрешить снятие сортировки третьим щелчком (по умолчанию true).',
  'In server mode, a rejection of the `onToggleColumnSort` promise reverts the sort (true by default); `false` — the new sort stays (ADR 0116).':
    'В серверном режиме при отклонении промиса `onToggleColumnSort` сортировка по умолчанию восстанавливается. При `false` сохраняется новый порядок (ADR 0116).',
  "Column totals the application knows (usually from the server): shown instead of the plugin's computation, as text by the column type (ADR 0229, §6).":
    'Итоги колонок от приложения, обычно полученные с сервера. Заменяют расчёт плагина и выводятся текстом по типу колонки (ADR 0229, §6).',
  'The user showed or hid columns from the menu. For a group and "Show all" — one call with all affected leaves.':
    'Пользователь показал или скрыл колонки через меню. Для группы и команды «Показать все» обработчик получает все затронутые конечные колонки за один вызов.',
  'One displayed group, leaf or the root of a column visibility panel.':
    'Одна группа, конечная колонка или корень панели видимости колонок.',
  'Toggle the eligible leaves together. Returns only the changes applied.':
    'Переключает все доступные конечные колонки вместе. Возвращает только применённые изменения.',
  'Action: remove the sort, filter and grouping of a hidden column (ADR 0204, HT4)':
    'Снятие сортировки, фильтра и группировки скрытой колонки (ADR 0204, HT4).',
  'Action: show or hide a column': 'Показ или скрытие колонки.',
  'Tooltip of the eraser button on a hidden column: what applies to it now (`transforms`) and what pressing does':
    'Подсказка кнопки очистки скрытой колонки с действующими преобразованиями (`transforms`) и результатом нажатия.',
  'Root checkbox of the columns menu tree: show or hide all':
    'Корневой флажок дерева меню колонок для показа или скрытия всех колонок.',
  'Toolbar button and accessible name of the columns menu (`columnVisibility`)':
    'Кнопка панели инструментов и доступное имя меню колонок (`columnVisibility`).',
  'Short value of the "Columns" section of "View settings": nothing is hidden (ADR 0215)':
    'Краткий текст раздела «Колонки» в настройках представления, когда видны все колонки (ADR 0215).',
  'Announcement: columns (`columns`) were hidden, their transforms (`list`) remain':
    'Объявление о скрытых колонках (`columns`) и сохранённых преобразованиях (`list`).',
  'Short value of the "Columns" section of "View settings": how many columns are hidden':
    'Число скрытых колонок в разделе «Колонки» настроек представления.',
  'Stub: all columns are hidden (ADR 0123)':
    'Заглушка при скрытии всех колонок (ADR 0123).',
  "A hidden column's item in the accessible name (ADR 0204, HT3)":
    'Пункт скрытой колонки в доступном имени (ADR 0204, HT3).',
  'Header kebab item: hide the column':
    'Команда скрытия колонки в меню заголовка.',
  'Kebab item of a nested header group: hide the group':
    'Команда скрытия группы в меню вложенной группы заголовков.',
  'Columns menu text when the search found nothing':
    'Текст меню колонок при пустом результате поиска.',
  'Button that resets column visibility to the initial state':
    'Кнопка восстановления исходной видимости колонок.',
  'Placeholder and accessible name of the search in the columns menu':
    'Заполнитель и доступное имя поиска в меню колонок.',
  'Columns menu footer: how many columns are visible':
    'Число видимых колонок внизу меню.',
  'Button of the "all columns hidden" stub: show all columns':
    'Кнопка «Показать все колонки» в заглушке скрытых колонок.',
  "Hint on a just-hidden column's item: its transforms (`list`) remain":
    'Подсказка о сохранённых преобразованиях (`list`) у только что скрытой колонки.',
  'Hint of the "Hide column" kebab item: transforms will remain':
    'Подсказка команды «Скрыть колонку» о сохранении преобразований.',
  'Business callback: the user showed or hid columns from the menu.':
    'Обработчик показа или скрытия колонок пользователем через меню.',
  'Cell menu item: cancel a pending save (ADR 0177, OB16).':
    'Команда отмены незавершённого сохранения в меню ячейки (ADR 0177, OB16).',
  'Accessible name of the context menu (`aria-label` on `role="menu"`)':
    'Доступное имя контекстного меню (`aria-label` на элементе с `role="menu"`).',
  'Cell menu item: retry a rejected save (ADR 0177, OB16).':
    'Команда повтора отклонённого сохранения в меню ячейки (ADR 0177, OB16).',
  'Cell menu item on touch: a hint with the full truncated text (ADR 0231, §6).':
    'Подсказка с полным текстом обрезанного значения в сенсорном меню ячейки (ADR 0231, §6).',
  'Options of the contextMenu plugin (ADR 0030).':
    'Параметры плагина contextMenu (ADR 0030).',
  'Product presentation of the entire cell menu.':
    'Представление всего меню ячейки в приложении.',
  "`false` — the plugin is present but inert (the browser's native menu).":
    'При `false` плагин подключён, но открывается стандартное меню браузера.',
  'UTF-8 BOM at the start of the file: without it Excel reads non-ASCII as ANSI. `true` by default.':
    'Метка BOM для UTF-8 в начале файла. Без неё Excel читает символы вне ASCII как ANSI. По умолчанию `true`.',
  "`'` prefix for text fields Excel would run as a formula. `true` by default.":
    "Префикс `'` для текстовых полей, которые Excel воспринял бы как формулы. По умолчанию `true`.",
  'Action: choose an export format, axes or preset':
    'Выбор формата, параметров или набора настроек экспорта.',
  'The "Export" toolbar button (`export`)':
    'Кнопка «Экспорт» на панели инструментов (`export`).',
  '"Rows" axis: the whole `data` in source order':
    'Вариант «Строки» со всеми данными `data` в исходном порядке.',
  'Title of the "Columns" axis of the export panel':
    'Заголовок раздела «Колонки» на панели экспорта.',
  '"Columns" axis: all columns, including hidden ones':
    'Все колонки, включая скрытые.',
  '"Columns" axis: visible columns': 'Только видимые колонки.',
  'Title of the "Format" axis of the export panel':
    'Заголовок раздела «Формат» на панели экспорта.',
  '"Rows" axis with infinite scroll and no server export: loaded rows (ADR 0081)':
    'Загруженные строки при бесконечной прокрутке без серверного экспорта (ADR 0081).',
  '"Rows" axis: the current page': 'Строки текущей страницы.',
  "Accessible name of the export panel's preset row":
    'Доступное имя строки наборов настроек на панели экспорта.',
  'Title of the "Rows" axis of the export panel':
    'Заголовок раздела «Строки» на панели экспорта.',
  'The "Export" button in the export panel':
    'Кнопка «Экспорт» на панели экспорта.',
  '"Rows" axis: selected rows': 'Выделенные строки.',
  '"Rows" axis: as shown — a list from `exportViewSorting` and `exportViewFiltering`':
    'Строки в текущем представлении с учётом `exportViewSorting` и `exportViewFiltering`.',
  'Action: export data (`exportData`)': 'Экспорт данных (`exportData`).',
  'Server row model export refused: more rows than the `maxLoadedRows` limit (ADR 0190)':
    'Отказ в экспорте из серверной модели строк при превышении лимита `maxLoadedRows` (ADR 0190).',
  'What is allowed per axis (rows, columns, formats); the rest is unavailable.':
    'Доступные варианты строк, колонок и форматов. Остальные варианты недоступны.',
  'File name without extension (`export` by default).':
    'Имя файла без расширения (по умолчанию `export`).',
  'Export formats; one CSV by default.':
    'Форматы экспорта. По умолчанию только CSV.',
  "Overrides a cell's value in the export.":
    'Переопределяет значение ячейки при экспорте.',
  'Limit of rows the export loads from the server row model (10,000 by default).':
    'Предел числа строк, загружаемых из серверной модели при экспорте (по умолчанию 10 000).',
  'Server export (`dataMode.export`, ADR 0169): the consumer performs it; a promise keeps the export pending.':
    'Серверный экспорт (`dataMode.export`, ADR 0169) выполняет приложение. До завершения промиса экспорт остаётся в состоянии ожидания.',
  'The file was downloaded by the client.': 'Клиент скачал файл.',
  'Quick setting presets: `table.exportData(id)` and the panel buttons.':
    'Наборы настроек для быстрого выбора через `table.exportData(id)` и кнопки панели.',
  '"Apply" after entry `after`: a list separator, not a step (§14).':
    '«Применить» после записи `after` разделяет список и не считается шагом (§14).',
  'A change the history can record (ADR 0222, §16): the kind, cells, rows and a move; an application entry has its label.':
    'Изменение для истории (ADR 0222, §16) с видом операции, ячейками, строками и перемещением. У записи приложения есть своя подпись.',
  'A history entry for the application and the popup.':
    'Запись истории для приложения и всплывающей панели.',
  "The entry's action — the first line of the popup item.":
    'Действие записи в первой строке пункта панели.',
  'Cells in the entry; 0 for an application entry.':
    'Число ячеек в записи. Для записи приложения равно нулю.',
  'The target — a cell, a row or a number of cells — the second line of the item.':
    'Цель действия во второй строке пункта. Это ячейка, строка или количество ячеек.',
  'One-line label: the action and the target.':
    'Однострочная подпись с действием и целью.',
  "The entry's changes are not applied yet — cells and rows have drafts (§14).":
    'Изменения записи ещё не применены, у ячеек и строк есть черновики (§14).',
  'Cells changed since then and were skipped (ADR 0222, §6).':
    'Ячейки пропущены, поскольку с момента записи их изменили (ADR 0222, §6).',
  "The entry's cell is hidden by a filter or is on another page (§9).":
    'Ячейка записи скрыта фильтром или находится на другой странице (§9).',
  'Cells are no longer in the data — skipped (§7).':
    'Ячеек больше нет в данных, поэтому они пропущены (§7).',
  "The row was moved again after the move — undo didn't touch it (§13).":
    'Строку переместили повторно, поэтому отмена её не затронула (§13).',
  'Nothing to undo.': 'Нет действий для отмены.',
  'Nothing to redo.': 'Нет действий для повтора.',
  "Cells can't be changed right now — the entry stays (§3).":
    'Сейчас ячейки изменить нельзя. Запись сохраняется (§3).',
  'Redo announcement.': 'Объявление о повторе.',
  'Undo announcement (`name` — the entry).':
    'Объявление об отмене (`name` обозначает запись).',
  'Entry of an edit of one cell (`name` — the action, `target` — the cell).':
    'Запись об изменении одной ячейки (`name` обозначает действие, `target` обозначает ячейку).',
  'Entry of an operation on several cells (`name` — the action, `count` — cells).':
    'Запись об операции над несколькими ячейками (`name` обозначает действие, `count` задаёт число ячеек).',
  'Edit history: the button and the popup title.':
    'Кнопка истории изменений и заголовок всплывающей панели.',
  'The "Apply" separator (§14).': 'Разделитель «Применить» (§14).',
  'Second line of a popup item for an operation on several cells.':
    'Вторая строка пункта панели для операции над несколькими ячейками.',
  "Hint of the current entry's dot (§11).":
    'Подсказка маркера текущей записи (§11).',
  'Empty history.': 'Пустая история.',
  'Explanation of an empty history.': 'Пояснение к пустой истории.',
  'Popup footer button: back to the view before the first edit (§11).':
    'Кнопка внизу панели для возврата к виду до первой правки (§11).',
  'An undone entry — for screen readers.':
    'Пометка отменённой записи для экранных дикторов.',
  'Mark of an entry whose changes are not applied yet (§14).':
    'Пометка записи с ещё не применёнными изменениями (§14).',
  'Redo an undone edit.': 'Повтор отменённой правки.',
  'The "Redo" button and item with the entry\'s label.':
    'Кнопка и пункт «Повторить» с подписью записи.',
  'Go to a history entry — a catalog action.':
    'Переход к записи истории из каталога действий.',
  'Undo the last edit (ADR 0222, §11).':
    'Отмена последней правки (ADR 0222, §11).',
  'The "Undo" button and item with the entry\'s label.':
    'Кнопка и пункт «Отменить» с подписью записи.',
  'Whether a change is recorded (§16): together with `sources` — recorded if both agree.':
    'Определяет, войдёт ли изменение в историю (§16). Вместе с `sources` требует выполнения обоих условий.',
  'The cell changed from outside after the entry: skip it (default) or write over it.':
    'Если после записи ячейку изменили извне, пропустить её (по умолчанию) или перезаписать.',
  '"Undo" and "Redo" items in the cell context menu. `true` by default.':
    'Пункты «Отменить» и «Повторить» в контекстном меню ячейки. По умолчанию `true`.',
  'The "History" button in the automatic toolbar. `false` skips automatic placement only.':
    'Кнопка «История» на автоматической панели инструментов. Значение `false` отключает только автоматическое размещение.',
  'Entry limit; the oldest one goes away. 30 by default.':
    'Предел числа записей. Самая старая удаляется. По умолчанию 30.',
  'Cells across all entries; the oldest go away. 50,000 by default (ADR 0223).':
    'Предел числа ячеек во всех записях. Старые записи удаляются первыми. По умолчанию 50 000 (ADR 0223).',
  "Change kinds recorded in the history (ADR 0222, §16): `'edit'`, `'paste'`, `'row'`, `'app'`…; unset means all. What isn't recorded can't be undone.":
    "Виды изменений в истории (ADR 0222, §16), например `'edit'`, `'paste'`, `'row'`, `'app'`. По умолчанию записываются все. Изменение без записи отменить нельзя.",
  '"Undo" and "Redo" buttons in the automatic toolbar. `false` skips automatic placement only.':
    'Кнопки «Отменить» и «Повторить» на автоматической панели инструментов. Значение `false` отключает только автоматическое размещение.',
  'Applies with saved changes, from oldest to newest (§14).':
    'Применения с сохранёнными изменениями от старых к новым (§14).',
  'From oldest to newest.': 'От старых к новым.',
  'Number of done entries: `entries[position - 1]` is undone next.':
    'Число выполненных записей. Следующей отменяется `entries[position - 1]`.',
  "An edit session (ADR 0040, §2): the cell, the draft and the value at the start. It lives in the plugin's slice and survives the editor unmounting.":
    'Сеанс редактирования (ADR 0040, §2) хранит ячейку, черновик и исходное значение в срезе плагина и переживает размонтирование редактора.',
  "Draft in the column type (ADR 0175, §1); `undefined` — the typed text doesn't parse into the type.":
    'Черновик в типе колонки (ADR 0175, §1). Значение `undefined` означает, что введённый текст не удалось преобразовать.',
  'Error text of the last save: `validate` or type parsing.':
    'Текст ошибки последнего сохранения при проверке `validate` или преобразовании типа.',
  "The edit was opened from an error: the server's refusal text (ADR 0041).":
    'Редактор открыт из сообщения об ошибке. Здесь хранится причина отказа сервера (ADR 0041).',
  "Draft as text: what's typed in the field; at the start — the value in the table's language.":
    'Текст черновика в поле. При открытии содержит значение на языке таблицы.',
  'What the developer allows per axis; a value outside the list is unavailable.':
    'Разрешённые разработчиком варианты каждого параметра. Значения вне списка недоступны.',
  'Format ids.': 'Идентификаторы форматов.',
  'Column data type: the sheet writes date-type columns as dates.':
    'Тип данных колонки. В электронной таблице даты записываются как даты.',
  'Pinning side in the grid.': 'Сторона закрепления в таблице.',
  'Column width in the grid, px.': 'Ширина колонки в таблице в пикселях.',
  "A column's data type as the sheet reads it (ADR 0172, DT17).":
    'Тип данных колонки для электронной таблицы (ADR 0172, DT17).',
  'Numeric display options. XLSX preserves percentage scale and displays currency codes and short units on numeric values.':
    'Параметры отображения чисел. XLSX сохраняет масштаб процентов и показывает рядом с числами коды валют и краткие обозначения единиц измерения.',
  'Custom-format cell value → date.':
    'Преобразование значения ячейки из пользовательского формата в дату.',
  'Context of an async export: `signal` is aborted on cancel (ADR 0153, §1).':
    'Контекст асинхронного экспорта. При отмене срабатывает `signal` (ADR 0153, §1).',
  'Export data: columns and rows of values in column order.':
    'Данные экспорта с колонками и строками значений в порядке колонок.',
  'Table locale used for measurement labels in XLSX. Defaults to en-US.':
    'Локаль таблицы для обозначений единиц измерения в XLSX. По умолчанию en-US.',
  "The table's time zone (`useCreateTable({ timeZone })`, ADR 0169); without it — the browser's.":
    'Часовой пояс таблицы (`useCreateTable({ timeZone })`, ADR 0169). По умолчанию используется часовой пояс браузера.',
  'File extension without the dot.': 'Расширение файла без точки.',
  'Format label.': 'Название формата.',
  'A promise — the export waits for it, the button shows pending (ADR 0073, §2).':
    'Экспорт ждёт завершения промиса, кнопка показывает состояние ожидания (ADR 0073, §2).',
  'Server export: the consumer performs it; a promise keeps the button busy.':
    'Серверный экспорт выполняет приложение. До завершения промиса кнопка занята.',
  'A localized export option and its availability in this table.':
    'Переведённое название варианта экспорта и его доступность в этой таблице.',
  "A quick preset: sets only the listed axes and doesn't export anything.":
    'Набор настроек меняет только перечисленные параметры и не запускает экспорт.',
  'Format id from `formats`.': 'Идентификатор формата из `formats`.',
  'Export request: in `onExport` — to the server, in `onExported` — the download result.':
    'Запрос экспорта. В `onExport` передаётся серверу, в `onExported` содержит результат скачивания.',
  'Only in `onExported`: file name without extension.':
    'Только в `onExported`. Имя файла без расширения.',
  'Server row model only, in server `onExport` (ADR 0138, §10): the result set to export and the selection slice — selected `id`s or "all except". The "all except" slice also arrives without the server row model — with server pagination and infinite scroll (ADR 0179, §3).':
    'Для серверной модели строк в серверный `onExport` передаются выборка для экспорта и срез выделения (ADR 0138, §10) со списком выбранных `id` или в режиме «все, кроме». При серверной пагинации и бесконечной прокрутке срез «все, кроме» передаётся и без серверной модели строк (ADR 0179, §3).',
  'Column → the name of its `aggregationFn`; explicit string names only.':
    'Сопоставление колонок с именами `aggregationFn`. Учитываются только явно заданные строки.',
  "Columns with `aggregationScope: 'all'` (ADR 0229).":
    "Колонки с `aggregationScope: 'all'` (ADR 0229).",
  'Grouping columns by level (ADR 0144); empty without grouping.':
    'Колонки группировки по уровням (ADR 0144). Без группировки список пуст.',
  'Only in `onExported`.': 'Только в `onExported`.',
  "Only for `rows: 'selected'` in server `onExport`: ids of all selected rows.":
    "Идентификаторы всех выделенных строк только при `rows: 'selected'` в серверном `onExport`.",
  'Export settings: one value on each axis.':
    'Настройки экспорта с одним значением каждого параметра.',
  'Announcement of a new log entry: the number of entries.':
    'Объявление о новой записи журнала с числом записей.',
  'Dismiss all log entries when none of them has an edit (ADR 0227, §6).':
    'Очистка журнала, когда ни в одной записи нет правок (ADR 0227, §6).',
  'Log entry: dismiss it.': 'Удаление записи из журнала.',
  'Log group: dismiss its entries without edits.':
    'Удаление записей группы без правок.',
  'Discard the edits of all entries and dismiss the rest (ADR 0227, §6).':
    'Сброс правок всех записей и удаление остальных записей (ADR 0227, §6).',
  'Question buttons: discard and keep the edits.':
    'Кнопки подтверждения сброса и сохранения правок.',
  'The question before discarding all edits: their number.':
    'Вопрос перед сбросом всех правок с их количеством.',
  'Log group: discard its edits (ADR 0227, §4).':
    'Сброс правок группы журнала (ADR 0227, §4).',
  "Number of the group's targets: cells, rows, other objects.":
    'Число объектов в группе, включая ячейки, строки и другие объекты.',
  'Failure log: the popover title (ADR 0177, §7).':
    'Заголовок всплывающей панели журнала ошибок (ADR 0177, §7).',
  'Failure log button with the number of entries.':
    'Кнопка журнала ошибок с числом записей.',
  'Empty failure log.': 'Пустой журнал ошибок.',
  'Explanation of an empty failure log.': 'Пояснение к пустому журналу ошибок.',
  'Log entry: scroll to the target.': 'Прокрутка к объекту записи журнала.',
  "Hint of an entry's dot (ADR 0224).": 'Подсказка маркера записи (ADR 0224).',
  "Scrolling to the entry's target failed (ADR 0227, §7).":
    'Не удалось прокрутить к объекту записи (ADR 0227, §7).',
  'A factory argument with a toolbar button.':
    'Аргумент фабрики с кнопкой панели инструментов.',
  'Product trigger and failure journal surface.':
    'Кнопка открытия и панель журнала ошибок приложения.',
  'Position in the automatic toolbar. `false` skips automatic placement only.':
    'Позиция на автоматической панели инструментов. Значение `false` отключает только автоматическое размещение.',
  'State and commands a product widget can consume independently of its presentation.':
    'Состояние и команды виджета приложения, доступные независимо от его представления.',
  'A fill cell for `getFillValue` (ADR 0219, WR26).':
    'Ячейка заполнения для `getFillValue` (ADR 0219, WR26).',
  'Number of the fill cell on the line: 0 is the closest to the source.':
    'Номер ячейки вдоль линии заполнения. Ноль соответствует ближайшей к источнику ячейке.',
  "The cell's row.": 'Строка ячейки.',
  'Return it to leave the cell as is.':
    'Верните это значение, чтобы оставить ячейку без изменений.',
  'The value by the copy, series or repeat rule.':
    'Значение по правилу копирования, продолжения ряда или повтора.',
  'Source values of the line along the fill axis.':
    'Исходные значения вдоль оси заполнения.',
  '"Showing N of M" in the status bar':
    'Текст «Показано N из M» в строке состояния.',
  'Short counter forms in a narrow status bar (ADR 0083, TX6); never truncated':
    'Краткие формы счётчика для узкой строки состояния (ADR 0083, TX6). Всегда видны целиком.',
  'Stub of an empty filtering result':
    'Заглушка пустого результата фильтрации.',
  'Clear all filters (summary, empty-result stub)':
    'Сброс всех фильтров в сводке и заглушке пустого результата.',
  'Replace the trigger and popup of the collapsed header menu together.':
    'Совместная замена кнопки и панели свёрнутого меню заголовка.',
  '`auto` — by threshold; `always` — always. `auto` by default.':
    'При `auto` учитывается порог, при `always` сворачивание действует всегда. По умолчанию `auto`.',
  "Header slots (`['rightHeaderSlot']` by default).":
    "Слоты заголовка (по умолчанию `['rightHeaderSlot']`).",
  'Collapse threshold for `auto` (3 by default).':
    'Порог сворачивания для `auto` (по умолчанию 3).',
  'Product menu for the actions of one column header.':
    'Меню приложения с действиями заголовка одной колонки.',
  "Invoke an enabled item's onClick, then dismiss when its closeOnClick is true.":
    'Вызывает onClick доступного пункта и закрывает меню, если closeOnClick равен true.',
  'Open or dismiss the current menu and its availability session.':
    'Открывает или закрывает текущее меню вместе с сеансом проверки доступности.',
  'A plugin-provided action panel to host in the product surface.':
    'Панель действий плагина для размещения в интерфейсе приложения.',
  'Requests the next block: the application appends it to the end of `data`. A promise means pending (a tail of skeleton rows) and failure (an error row with retry).':
    'Запрашивает следующий блок. Приложение добавляет его в конец `data`. Пока промис выполняется, в конце видны строки скелетонов, при отказе появляется строка ошибки с кнопкой повтора.',
  'Action: load a batch of rows': 'Загрузка очередной порции строк.',
  'Announcement that a load-more block arrived':
    'Объявление о поступлении очередного блока строк.',
  'Loaded row counter in the status bar (`infiniteScroll({ loadedCount })`): total unknown and known':
    'Счётчик загруженных строк в строке состояния (`infiniteScroll({ loadedCount })`) для известного и неизвестного общего количества.',
  'Load-more error row (ADR 0081): text and the retry button':
    'Текст и кнопка повтора в строке ошибки дозагрузки (ADR 0081).',
  'Root rows in `data` at the time of the request — the offset of the next block.':
    'Число корневых строк в `data` на момент запроса задаёт смещение следующего блока.',
  'Aborted when the load is stale: sorting, filters or search changed.':
    'Срабатывает, когда запрос устарел из-за изменения сортировки, фильтров или поиска.',
  'Whether the server has more rows.': 'Есть ли на сервере ещё строки.',
  'Loaded row counter in the automatic status bar; off by default.':
    'Счётчик загруженных строк в автоматической строке состояния. По умолчанию выключен.',
  'Requests the next block; read live.':
    'Запрашивает следующий блок. Используется актуальный обработчик.',
  'How many rows before the edge to request a block; the rows in the window by default.':
    'За сколько строк до края запрашивать блок. По умолчанию равно числу строк в видимой области.',
  'Secondary text describing what happens on selection.':
    'Дополнительный текст о результате выбора.',
  'A checkable menu item that stays open when selected.':
    'Пункт с флажком, при выборе которого меню остаётся открытым.',
  'Opens a nested section. Expose it with aria-haspopup.':
    'Открывает вложенный раздел. Укажите это через aria-haspopup.',
  'Keyboard shortcut in platform-specific display and ARIA formats.':
    'Сочетание клавиш для отображения на текущей платформе и в формате ARIA.',
  'Marks an irreversible action for danger styling.':
    'Помечает необратимое действие для оформления как опасного.',
  'Full error message or reason the action is blocked.':
    'Полный текст ошибки или причина блокировки действия.',
  'Button that clears the quick search': 'Кнопка очистки быстрого поиска.',
  'The user changed the page or its size (a button, the size select). A size change returns to the first page: `(0, newSize)`. In server mode a promise is the page request: the grid waits, a rejection returns the previous page (ADR 0116).':
    'Пользователь сменил страницу кнопкой или выбрал её размер. При смене размера открывается первая страница `(0, newSize)`. В серверном режиме таблица ждёт промис запроса страницы и при отказе возвращает предыдущую страницу (ADR 0116).',
  'Action: change the page': 'Смена страницы.',
  'Action: change the page size': 'Смена размера страницы.',
  'Pagination buttons: tooltips and accessible names':
    'Подсказки и доступные имена кнопок пагинации.',
  "Page number button: accessible name and label — the number in the table's language":
    'Доступное имя и подпись кнопки страницы с номером на языке таблицы.',
  'Page change announcement': 'Объявление о смене страницы.',
  'Page change announcement when the page count is unknown':
    'Объявление о смене страницы при неизвестном числе страниц.',
  'Page number field: accessible name and the label on the right, "of 40"':
    'Доступное имя поля номера страницы и подпись справа, например «из 40».',
  'Row range of the current page: "1–25 of 1000"':
    'Диапазон строк текущей страницы, например «1–25 из 1000».',
  'Row range of the page when the total is unknown: "1–25 of many" (ADR 0158)':
    'Диапазон строк страницы при неизвестном итоге, например «1–25 из многих» (ADR 0158).',
  'Accessible name of the pagination control (`aria-label` on `role="navigation"`)':
    'Доступное имя пагинации (`aria-label` на элементе с `role="navigation"`).',
  'Visible label of the page size select':
    'Видимая подпись списка размеров страницы.',
  'Initial page size in top-level rows (25 by default). A state seed: the `pagination` slice owns the current size (ADR 0039).':
    'Начальное число строк верхнего уровня на странице (по умолчанию 25). Текущий размер хранится в срезе `pagination` (ADR 0039).',
  'Initial value of the slice the grid owns; takes precedence over `initialPageSize`.':
    'Начальное значение среза под управлением таблицы. Имеет приоритет перед `initialPageSize`.',
  'Page and its size set by the application; without it the grid keeps the slice.':
    'Страница и её размер от приложения. Если не заданы, срез хранит таблица.',
  'Page change business callback (a factory argument); read live.':
    'Обработчик смены страницы из аргументов фабрики. Используется актуальная версия.',
  "Going to a page (ADR 0192): `'buttons'` — a row of numbers instead of the \"first\" and \"last\" buttons, `'input'` — a number field, `false` — only four buttons. `'buttons'` by default; in a narrow bar and with an unknown total — four buttons.":
    "Переход к странице (ADR 0192). Режим `'buttons'` показывает ряд номеров вместо кнопок первой и последней страниц, `'input'` выводит числовое поле, `false` оставляет четыре кнопки. По умолчанию `'buttons'`. На узкой панели и при неизвестном итоге остаются четыре кнопки.",
  'Page size options (10/25/50/100 by default); `false` — no select.':
    'Размеры страницы (по умолчанию 10/25/50/100). Значение `false` скрывает список.',
  'With pages from the server, a rejection of the `onPageChange` promise returns the previous page and its size (true by default); `false` — the new page stays (ADR 0116).':
    'При серверной пагинации отказ промиса `onPageChange` по умолчанию возвращает предыдущую страницу и её размер. При `false` остаётся новая страница (ADR 0116).',
  "A write operation batch waiting for an answer (ADR 0219, §10): one entry per batch with a map of cells by cell key, so a pending change doesn't rewrite the slice entry per cell.":
    'Пакет операций записи в ожидании ответа (ADR 0219, §10). Одна запись на пакет хранит ячейки по ключам, чтобы смена статуса ожидания не требовала перезаписи среза для каждой ячейки.',
  'Query and visibility of restored pinned rows.':
    'Запрос и видимость восстановленных закреплённых строк.',
  'Ordered row IDs at the top and bottom edges.':
    'Упорядоченные идентификаторы строк у верхнего и нижнего краёв.',
  'A draft with owner-formatted values and the same commands as the built-in panel.':
    'Черновик со значениями в формате владельца и командами встроенной панели.',
  'Scroll to the target. A successful jump closes the panel.':
    'Прокручивает к объекту. При успешном переходе панель закрывается.',
  'Input to a product-owned export trigger and settings panel.':
    'Данные для кнопки экспорта и панели настроек приложения.',
  'Only one settings combination is available. The trigger may run it directly.':
    'Доступна одна комбинация настроек. Кнопка может сразу запустить экспорт.',
  'A single journal entry or a batch sharing the same failure reason.':
    'Одна запись журнала или пакет с общей причиной ошибки.',
  'Revert the underlying edits and remove their failure entries.':
    'Отменяет правки и удаляет соответствующие записи об ошибках.',
  'Available for entries without edits.': 'Доступно для записей без правок.',
  'Retry through the original source, including its bulk command if present.':
    'Повторяет операцию через исходный обработчик, используя его массовую команду при наличии.',
  "Controlled product trigger and panel for the table's failure journal.":
    'Управляемая кнопка и панель журнала ошибок таблицы в приложении.',
  'Newest first. Available while the panel is open.':
    'Сначала новые записи. Доступны при открытой панели.',
  'The product owns the draft trigger, dialog layout and focus.':
    'Приложение управляет кнопкой черновиков, разметкой диалога и фокусом.',
  'Active drafts plus open editors that can be applied.':
    'Активные черновики и открытые редакторы, изменения которых можно применить.',
  'Active records in insertion order, available while open.':
    'Активные записи в порядке добавления. Доступны при открытой панели.',
  'Quick search field in the toolbar (`quickSearch`): placeholder and accessible name':
    'Заполнитель и доступное имя поля быстрого поиска на панели инструментов (`quickSearch`).',
  'Search hint: labels of the columns it searches (ADR 0053)':
    'Подсказка поиска с названиями колонок, по которым ведётся поиск (ADR 0053).',
  'Search hint when there is nothing to search':
    'Подсказка поиска при отсутствии доступных для поиска данных.',
  '`false` disables the plugin: search is not applied.':
    'Значение `false` отключает плагин и применение поиска.',
  'Search string set by the application; without it the grid keeps the slice.':
    'Строка поиска от приложения. Если она не задана, срез хранит таблица.',
  'Delay before applying input in the search field, ms (200 by default).':
    'Задержка применения введённого запроса в миллисекундах (по умолчанию 200).',
  '"Showing N of M" in the automatic status bar while a search is active (off by default).':
    'Счётчик «Показано N из M» в автоматической строке состояния при активном поиске (по умолчанию выключен).',
  "Business callback: the user changed the search string (after the debounce); `columnIds` are the columns the grid searches. In server mode it is also called when the column set changes while the search isn't empty (ADR 0053); a promise is the data request: the grid waits, a rejection marks the search field (ADR 0116).":
    'Обработчик изменения поискового запроса после задержки ввода. В `columnIds` перечислены колонки для поиска. В серверном режиме обработчик также вызывается при изменении состава колонок с непустым запросом (ADR 0053). Таблица ждёт промис запроса данных и при отказе отмечает поле поиска (ADR 0116).',
  'Show a skeleton instead of the rows on screen right away.':
    'Сразу показывает скелетон вместо видимых строк.',
  'Replace the trigger and popup of the collapsed row menu together.':
    'Совместная замена кнопки и панели свёрнутого меню строки.',
  'Collapse threshold for `auto` (2 by default — more aggressive than headers).':
    'Порог сворачивания для `auto` (по умолчанию 2, ниже порога заголовков).',
  'Product menu for the actions of one row.':
    'Меню приложения с действиями одной строки.',
  'Hidden header labels of service columns (`label` of a `ServiceColumn` entry)':
    'Скрытые подписи заголовков служебных колонок (поле `label` записи `ServiceColumn`).',
  'Width with collapsed actions (the rowActionMenu kebab, 56 by default).':
    'Ширина при свёрнутых действиях с кнопкой меню rowActionMenu (по умолчанию 56).',
  "`'auto'` (default) — the column is shown only when plugins added row actions; `'always'` — always (ADR 0050).":
    "В режиме `'auto'` (по умолчанию) колонка видна только при наличии действий строки от плагинов, в режиме `'always'` видна всегда (ADR 0050).",
  'Width of the actions column, px (120 by default).':
    'Ширина колонки действий в пикселях (по умолчанию 120).',
  "Server grouping (ADR 0159, §5): the group's grouping column values after the move — column → value.":
    'При серверной группировке (ADR 0159, §5) сопоставляет колонки группировки с их значениями для группы после перемещения.',
  'Position among siblings after the move.':
    'Позиция среди строк одного родителя после перемещения.',
  'Parent after the move; `undefined` — the root.':
    'Родитель после перемещения. Значение `undefined` соответствует корневому уровню.',
  "The group's grouping column values before the move.":
    'Значения колонок группировки у группы до перемещения.',
  'Position among siblings before the move (ADR 0222, §13).':
    'Позиция среди строк одного родителя до перемещения (ADR 0222, §13).',
  'Parent before the move.': 'Родитель до перемещения.',
  'The move was made by the edit history: undo or redo (ADR 0222, §13).':
    'Перемещение выполнено через отмену или повтор в истории правок (ADR 0222, §13).',
  'A row was reordered (ADR 0112): `dragIndex`/`hoverIndex` are positions among the shown rows before the move, `parentId`/`index` are the parent and the position among siblings after it. A promise shows pending on the handle; a rejected lazy move returns the row.':
    'Строка перемещена (ADR 0112). Пара `dragIndex` и `hoverIndex` задаёт позиции среди показанных строк до перемещения, `parentId` и `index` задают родителя и позицию среди его строк после перемещения. Пока выполняется промис, ручка показывает ожидание. При отказе в дереве с отложенной загрузкой строка возвращается на место.',
  'Action: waiting for the target branch before the move':
    'Ожидание целевой ветви перед перемещением.',
  'Action: cancel a row move': 'Отмена перемещения строки.',
  'Action: the drop position changed': 'Смена позиции вставки.',
  'Action: drop a row': 'Завершение перетаскивания строки.',
  'Action: expand a group by pausing over it':
    'Раскрытие группы при задержке указателя над ней.',
  'Action: a row handle menu item': 'Команда меню ручки строки.',
  'Action: nest a row with a key': 'Вложение строки с клавиатуры.',
  'Announcement that a row move was refused':
    'Объявление об отказе в перемещении строки.',
  'Refusal text of a row move when the server sent none (ADR 0112)':
    'Текст отказа в перемещении строки, когда сервер не указал причину (ADR 0112).',
  'Handle menu section with grouping (ADR 0186, §5).':
    'Раздел меню ручки при группировке (ADR 0186, §5).',
  'Handle menu with server grouping: an adjacent group (ADR 0189, §5).':
    'Соседняя группа в меню ручки при серверной группировке (ADR 0189, §5).',
  'Row handle menu in the server row model: to the ends of the list (ADR 0159, §6)':
    'Переходы к началу и концу списка в меню ручки строки при серверной модели строк (ADR 0159, §6).',
  'Row handle menu items; `indentRow` / `outdentRow` — nest into the group above / move out of the group':
    'Команды меню ручки строки. Команда `indentRow` вкладывает строку в группу выше, `outdentRow` выводит её из группы.',
  'Whether a row can be dragged; any row by default. To disable the plugin — `enabled`.':
    'Можно ли перетаскивать строку. По умолчанию можно любую. Для отключения плагина используйте `enabled`.',
  'Pause over a collapsed group after which it expands, ms; 500 by default, `0` — never expand (ADR 0109).':
    'Задержка над свёрнутой группой до раскрытия в миллисекундах. По умолчанию 500, значение `0` отключает раскрытие (ADR 0109).',
  'The drag was cancelled: Escape, a drop outside, disallowed on the fly, the row went away (ADR 0040).':
    'Перетаскивание отменено клавишей Escape, отпусканием за пределами области, новым запретом или удалением строки (ADR 0040).',
  "A row was moved: its place after the move; a promise shows pending on the handle. In a lazy tree a move isn't allowed without it (ADR 0112).":
    'Позиция строки после перемещения. Пока промис выполняется, ручка показывает ожидание. В дереве с отложенной загрузкой без обработчика перемещение запрещено (ADR 0112).',
  'The new data order after the move — as a function of the previous one (ADR 0120, §4): the application applies it to its `data`.':
    'Новый порядок данных после перемещения как функция от предыдущего порядка (ADR 0120, §4). Приложение применяет её к своим данным `data`.',
  'Revert the move when the `onRowDragEnd` promise rejects; `true` by default. `false` — the client keeps the new order, a mismatch with the server is allowed (ADR 0114).':
    'Отменить перемещение при отказе промиса `onRowDragEnd`. По умолчанию `true`. При `false` клиент сохраняет новый порядок, даже если он расходится с серверным (ADR 0114).',
  "The row has children that aren't in `subRows` (ADR 0054).":
    'У строки есть дочерние строки, которых нет в `subRows` (ADR 0054).',
  "Loads a lazy row's children — on every expand (ADR 0054). An array is shown right away, a promise — after waiting.":
    'Загружает дочерние строки при каждом раскрытии строки с отложенной загрузкой (ADR 0054). Массив отображается сразу, результат промиса после ожидания.',
  '`signal` is aborted when the expand is cancelled (ADR 0153, §1).':
    'При отмене раскрытия срабатывает `signal` (ADR 0153, §1).',
  'A row was expanded or collapsed. A promise on expand means pending (lazy loading of descendants): a rejection collapses the row back (ADR 0041).':
    'Строка раскрыта или свёрнута. При раскрытии промис означает ожидание загрузки потомков. При отказе строка снова сворачивается (ADR 0041).',
  'Action: expand or collapse a row': 'Раскрытие или сворачивание строки.',
  "Announcement of a row's children arriving asynchronously (`0` — an empty answer, ADR 0056)":
    'Объявление об асинхронном поступлении дочерних строк (`0` означает пустой ответ, ADR 0056).',
  'Announcement that expanding a row failed':
    'Объявление об ошибке раскрытия строки.',
  'Name and tooltip of the same button when everything is expanded':
    'Имя и подсказка той же кнопки, когда всё раскрыто.',
  'Name and tooltip of the expand button on an expanded row':
    'Имя и подсказка кнопки раскрытия у раскрытой строки.',
  'Name and tooltip of the button in the expand column header when some rows are collapsed (ADR 0160)':
    'Имя и подсказка кнопки в заголовке колонки раскрытия, когда часть строк свёрнута (ADR 0160).',
  'Name and tooltip of the expand button on a collapsed row (ADR 0015, RE13)':
    'Имя и подсказка кнопки раскрытия у свёрнутой строки (ADR 0015, RE13).',
  "Failure text of loading a row's children when the server sent none (ADR 0054)":
    'Текст ошибки загрузки дочерних строк, когда сервер не указал причину (ADR 0054).',
  'Expanded rows (`true` — all) set by the application; without it the grid keeps the slice.':
    'Раскрытые строки от приложения (`true` означает все строки). Если не заданы, срез хранит таблица.',
  "`'auto'` (default) — the column is shown only when the data has expandable rows; `'always'` — always (server mode, ADR 0050).":
    "При `'auto'` (по умолчанию) колонка видна только при наличии раскрываемых строк, при `'always'` видна всегда (серверный режим, ADR 0050).",
  'The "Expand all / Collapse all" button in the expand column header (ADR 0160, §2); `false` — expanding only per row. Shown by default.':
    'Кнопка «Раскрыть всё / Свернуть всё» в заголовке колонки раскрытия (ADR 0160, §2). По умолчанию видна. При `false` строки раскрываются только по отдельности.',
  "The row has children that aren't in `subRows` — `loadChildren` loads them (ADR 0054).":
    'У строки есть дочерние строки вне `subRows`. Их загружает `loadChildren` (ADR 0054).',
  "Loads a lazy row's children on every expand: an array — right away, a promise — after waiting. The grid keeps the last answer; caching is up to the application (ADR 0054).":
    'Загружает дочерние строки при каждом раскрытии. Массив отображается сразу, результат промиса после ожидания. Таблица хранит последний ответ, за кэширование отвечает приложение (ADR 0054).',
  'How many tree levels are expandable from the root (a NUMBER of levels, not an index): a row is expandable while `row.depth < maxDepth`. 1 by default — only roots have a toggle.':
    'Число раскрываемых уровней дерева от корня. Строку можно раскрыть при `row.depth < maxDepth`. По умолчанию 1, кнопка есть только у корневых строк.',
  'Row expand business callback (a factory argument); read live.':
    'Обработчик раскрытия строки из аргументов фабрики. Используется актуальная версия.',
  'A tree branch row stays under the header while its children are visible; nested ones stack (ADR 0160, §3). Off by default.':
    'Строка ветви дерева остаётся под заголовком, пока видны дочерние строки. Вложенные ветви располагаются друг под другом (ADR 0160, §3). По умолчанию выключено.',
  'Tooltip of the group button': 'Подсказка кнопки группировки.',
  'Grouping summary button in the toolbar and its popover title (ADR 0204, §5)':
    'Кнопка сводки группировки на панели инструментов и заголовок всплывающей панели (ADR 0204, §5).',
  "Remove a column's grouping level in the summary":
    'Удаление уровня группировки колонки в сводке.',
  'Clear all grouping in the summary': 'Сброс всей группировки в сводке.',
  'Grouping by a hidden column — in the accessible name of its item':
    'Группировка по скрытой колонке в доступном имени её пункта.',
  'Grouping level of a hidden column (`position` of `total`)':
    'Уровень группировки скрытой колонки (`position` из `total`).',
  'Tooltip of the ungroup button': 'Подсказка кнопки снятия группировки.',
  'Grouping columns in order, set by the application; without it the grid keeps the slice.':
    'Упорядоченный список колонок группировки от приложения. Если не задан, срез хранит таблица.',
  '`false` — no data row count in the group row (ADR 0184, §8).':
    'При `false` в строке группы нет счётчика строк данных (ADR 0184, §8).',
  'A group row stays under the header while its rows are visible; nested ones stack (ADR 0160, §3). Off by default.':
    'Строка группы остаётся под заголовком, пока видны её строки. Вложенные группы располагаются друг под другом (ADR 0160, §3). По умолчанию выключено.',
  'A new row in the batch (ADR 0178, §7): a temporary id, values and a place.':
    'Новая строка пакета с временным идентификатором, значениями и позицией (ADR 0178, §7).',
  'The row above the new one; none — the new row is first.':
    'Строка над новой. Если отсутствует, новая строка будет первой.',
  'Place in the visible list.': 'Позиция в видимом списке.',
  'Temporary id: the answer returns the saved row and failures by it.':
    'Временный идентификатор, по которому ответ возвращает сохранённую строку и ошибки.',
  'Labels for pinned rows and their actions.':
    'Подписи закреплённых строк и действий с ними.',
  'Enable the model.': 'Включает модель.',
  'Resolve saved pin IDs against the current server query.':
    'Находит строки по сохранённым идентификаторам закрепления с учётом текущего серверного запроса.',
  'Initial pin order for an uncontrolled grid.':
    'Начальный порядок закрепления для неуправляемой таблицы.',
  'Maximum number of rows across both edges. Defaults to five.':
    'Максимальное число строк у обоих краёв в сумме. По умолчанию пять.',
  'Called when the grid changes the pin order.':
    'Вызывается при изменении порядка закрепления таблицей.',
  'Pin order controlled by the application.':
    'Порядок закрепления под управлением приложения.',
  'Keep rows visible across filtering and pagination. Defaults to hide.':
    'Сохранять видимость строк при фильтрации и смене страниц. По умолчанию строки скрываются.',
  'Eligibility or the reason why the row cannot be pinned.':
    'Возможность закрепления строки или причина запрета.',
  'Confirm an optimistic pin, unpin or move.':
    'Подтверждает предварительное закрепление, открепление или перемещение.',
  'Edges offered by the row menu.': 'Края для закрепления в меню строки.',
  "A row's place: its parent and position among its siblings.":
    'Положение строки задают родитель и позиция среди его дочерних строк.',
  'Selection without listing rows: the whole result set is selected (`all`) except `except`, or not selected except `except`; `groups` nodes are groups whose state differs from their parent (ADR 0148); `branches` nodes are tree branches (ADR 0162). Group and branch nodes never appear together.':
    'Выделение без перечисления строк. Выбрана вся выдача (`all`) за исключением `except` либо выбраны только исключения `except`. Узлы `groups` обозначают группы, выделение которых отличается от родительского (ADR 0148), узлы `branches` обозначают ветви дерева (ADR 0162). Эти два вида узлов не встречаются вместе.',
  'Rows whose state is the opposite of `all`.':
    'Строки с состоянием выделения, противоположным `all`.',
  "A tree branch node in the selection tree (ADR 0162, §2): nodes nest like the row tree — a branch node sits inside its parent's node.":
    'Узел ветви в дереве выделения (ADR 0162, §2). Вложенность повторяет дерево строк, узел ветви находится внутри родительского узла.',
  'The whole branch is selected, except `except` and the `branches` nodes inside it.':
    'Выбрана вся ветвь за исключением `except` и вложенных узлов `branches`.',
  'Nested rows of the branch whose state is the opposite of `all`.':
    'Вложенные строки ветви с состоянием выделения, противоположным `all`.',
  "The branch's parent row.": 'Родительская строка ветви.',
  'A group node in the selection tree: the path of its values and the state inside it.':
    'Узел группы в дереве выделения с путём значений и состоянием внутри группы.',
  'The whole group is selected, except `except` and the `groups` nodes inside it.':
    'Выбрана вся группа за исключением `except` и вложенных узлов `groups`.',
  "Path of grouping values from the root: `['US', 'Smith']`.":
    "Путь значений группировки от корня, например `['US', 'Smith']`.",
  'The header checkbox selected (`true`) or cleared the rows of scope `scope`.':
    'Флажок заголовка выделил (`true`) строки в области `scope` или снял с них выделение.',
  'Action: select all rows of the page': 'Выделение всех строк страницы.',
  'Accessible name of the select-all checkbox':
    'Доступное имя флажка выделения всех строк.',
  'Addition to the selected counter: selected rows hidden by a filter (ADR 0045)':
    'Дополнение к счётчику выделения о выделенных строках, скрытых фильтром (ADR 0045).',
  'Selected row counter in the status bar (`rowSelection({ selectedCount })`)':
    'Счётчик выделенных строк в строке состояния (`rowSelection({ selectedCount })`).',
  'Accessible name of a group row checkbox: select the whole group (ADR 0148)':
    'Доступное имя флажка строки группы для выделения всей группы (ADR 0148).',
  'Accessible name of the row selection checkbox':
    'Доступное имя флажка выделения строки.',
  'Announcement of the number of selected rows':
    'Объявление числа выделенных строк.',
  '"All selected except k" when the server doesn\'t know the data rows in the result set (ADR 0144, §5)':
    '«Выбраны все, кроме k», когда серверу неизвестно число строк данных в выдаче (ADR 0144, §5).',
  'Tree branches selected without their row counts (ADR 0162, §4): "2 branches"':
    'Выделенные ветви дерева без подсчёта их строк (ADR 0162, §4), например «2 ветви».',
  'Groups are selected without their row counts (ADR 0148, §3): "12 rows and 2 groups"; `groups` is the `selectedGroupsCount` label, with zero rows — only that':
    'Выделенные группы без подсчёта их строк (ADR 0148, §3), например «12 строк и 2 группы». Параметр `groups` содержит подпись `selectedGroupsCount`. При нуле строк остаётся только она.',
  'Selected rows by `id`, or "all except" `{ all, except, groups?, branches? }` of the server row model (ADR 0138, §9; ADR 0148; ADR 0162), set by the application; without it the grid keeps the slice.':
    'Приложение задаёт выделенные строки по `id` или в формате «все, кроме» `{ all, except, groups?, branches? }` серверной модели строк (ADR 0138, §9, ADR 0148, ADR 0162). Иначе срез хранит таблица.',
  "Checkboxes on nested rows (ADR 0162): `true` — cascading to the subtree, `'self'` — each row is selected on its own; without it — checkboxes only on top-level rows.":
    "Флажки вложенных строк (ADR 0162). При `true` выделение распространяется на поддерево, при `'self'` каждая строка выбирается отдельно. По умолчанию флажки есть только на верхнем уровне.",
  'Overrides only the select-all control in this plugin.':
    'Заменяет только элемент выделения всех строк в этом плагине.',
  "The plugin's business callbacks, set directly in the factory arguments. Read live through `table.getHooks()`. A partial set is completed with no-op defaults (`resolveHooks`).":
    'Обработчики плагина из аргументов фабрики. Актуальные версии доступны через `table.getHooks()`. Для пропущенных обработчиков `resolveHooks` подставляет пустые функции.',
  "What the header checkbox selects (ADR 0179); `'filtered'` by default.":
    "Область выделения флажком заголовка (ADR 0179). По умолчанию `'filtered'`.",
  'Selected row counter in the automatic status bar (ADR 0038); off by default.':
    'Счётчик выделенных строк в автоматической строке состояния (ADR 0038). По умолчанию выключен.',
  'Where the grid searches — for the server, to search the same columns (ADR 0053).':
    'Список колонок для поиска, чтобы сервер искал по тем же колонкам, что и таблица (ADR 0053).',
  'Context of a server action callback.':
    'Контекст обработчика серверного действия.',
  'Aborted by the next server action and when the grid unmounts.':
    'Срабатывает при следующем серверном действии или размонтировании таблицы.',
  'Status of the server operation initiated by a control.':
    'Состояние серверной операции, запущенной элементом управления.',
  'Failure associated with this control until the next success or dismissal.':
    'Ошибка этого элемента управления до следующего успеха или закрытия сообщения.',
  'Rows in a group — from the group row of the response (ADR 0144, §2); read live.':
    'Актуальное число строк в группе из строки группы в ответе (ADR 0144, §2).',
  'Data rows in a group at all levels — for its label (ADR 0184); read live.':
    'Актуальное число строк данных всех уровней для подписи группы (ADR 0184).',
  'Loads rows; read live.':
    'Загружает строки. Используется актуальный обработчик.',
  'Action: load a block of rows': 'Загрузка блока строк.',
  'Action: a row transaction': 'Транзакция над строками.',
  'Announcement of a server row model transaction: rows added (ADR 0157)':
    'Объявление о добавлении строк в транзакции серверной модели строк (ADR 0157).',
  'Announcement of a server row model transaction: rows removed (ADR 0157)':
    'Объявление об удалении строк в транзакции серверной модели строк (ADR 0157).',
  "Rows per block; fixed for the table's lifetime.":
    'Число строк в блоке. Не меняется за время жизни таблицы.',
  'Rows in a group — from the group row of the response (ADR 0144); read live.':
    'Актуальное число строк в группе из строки группы в ответе (ADR 0144).',
  'Data rows in a group for its label (ADR 0184); read live.':
    'Актуальное число строк данных для подписи группы (ADR 0184).',
  'Loads rows `[start, end)`; read live.':
    'Загружает строки `[start, end)`. Используется актуальный обработчик.',
  'How many blocks to keep in the cache; long-unused ones beyond it are evicted.':
    'Число блоков в кэше. При превышении лимита вытесняются блоки, к которым дольше всего не обращались.',
  'Request for rows `[start, end)` under the current sorting, filters and search (ADR 0138, §1).':
    'Запрос строк `[start, end)` с текущими сортировкой, фильтрами и поиском (ADR 0138, §1).',
  'Column → the name of its `aggregationFn` (`sum`, `count`, `mean`…); string names only.':
    'Сопоставление колонок с именами `aggregationFn` (`sum`, `count`, `mean` и другие). Только строковые имена.',
  "Columns with `aggregationScope: 'all'`: the total and group aggregates span all tree nodes (ADR 0229).":
    "Для колонок с `aggregationScope: 'all'` общий итог и агрегаты групп охватывают все узлы дерева (ADR 0229).",
  'Group values from the root to the requested level; empty at the root.':
    'Значения групп от корня до запрошенного уровня. У корня список пуст.',
  'The row whose children are requested (lazy children, ADR 0138, §14); none for roots.':
    'Строка, для которой запрошены дочерние строки (отложенная загрузка, ADR 0138, §14). Для корневых строк отсутствует.',
  'Data rows in the whole result set with grouping: then the root holds groups.':
    'Число строк данных во всей выдаче при группировке, когда корень содержит группы.',
  'The total, if the server knows it.':
    'Общее количество, если оно известно серверу.',
  'Column totals over the whole result set (ADR 0144, §4); read from the root response.':
    'Итоги колонок по всей выдаче (ADR 0144, §4) из ответа корневого уровня.',
  'A plugin-owned status. Return undefined while it has nothing to report.':
    'Статус плагина. Верните undefined, пока сообщать нечего.',
  'An active status and its optional, currently reachable source.':
    'Активный статус и его источник, если он задан и доступен сейчас.',
  'Icon shown alongside the label in the summary.':
    'Иконка рядом с подписью в сводке.',
  'Optional settings destination. The grid exposes the link when that section is reachable.':
    'Необязательный переход к настройкам. Таблица показывает ссылку, когда раздел доступен.',
  'Configure the order of active indicators in the status summary and its preview.':
    'Порядок активных индикаторов в сводке состояния и её кратком представлении.',
  'Maximum number of preview labels. Defaults to two.':
    'Максимальное число подписей в кратком представлении. По умолчанию две.',
  'Show these active IDs first, then the remaining indicators in their default order.':
    'Сначала показывать активные индикаторы с этими идентификаторами, затем остальные в стандартном порядке.',
  'Ordered indicator IDs eligible for the preview. Defaults to the popover order.':
    'Упорядоченный список идентификаторов индикаторов для краткого представления. По умолчанию порядок совпадает со всплывающей панелью.',
  'A submitted cell (ADR 0041, §2): the save waits for the `onCellEdit` promise or was rejected. Separate from the active edit — other cells can be edited right away.':
    'Отправленная ячейка (ADR 0041, §2) ожидает завершения промиса `onCellEdit` или получила отказ. Хранится отдельно от активной правки, поэтому другие ячейки можно редактировать сразу.',
  'Submission number: a late result of an earlier submission is ignored.':
    'Номер отправки. Запоздалый результат предыдущей отправки игнорируется.',
  'The apply or write operation in which the refusal arrived (ADR 0227, §3).':
    'Операция применения или записи, при которой получен отказ (ADR 0227, §3).',
  'The submitted value in the column type.':
    'Отправленное значение в типе колонки.',
  "The server's refusal text (for `error`).":
    'Текст отказа сервера для `error`.',
  'The submitted value as text.': 'Отправленное значение в виде текста.',
  'The header sets the height of its header level from its content; the label wraps by itself.':
    'От содержимого заголовка зависит высота его уровня. Подпись переносится автоматически.',
  'The column sets the row height from its content; the text wraps by itself.':
    'Содержимое колонки задаёт высоту строки. Текст переносится автоматически.',
  'Wraps the header label within the header row height: whole lines, the last one with `…`.':
    'Переносит подпись в пределах высоты строки заголовков. Видны целые строки текста, последняя заканчивается на `…`.',
  'Wraps cell text within the row height: whole lines, the last one with `…`.':
    'Переносит текст ячейки в пределах высоты строки. Видны целые строки текста, последняя заканчивается на `…`.',
  'Estimated height of an unmeasured row, px; the row height by default.':
    'Расчётная высота ещё не измеренной строки в пикселях. По умолчанию равна высоте строки.',
  'Line limit of an `autoHeaderHeight` header, then `…` with a tooltip; 3 by default.':
    'Предел числа строк заголовка с `autoHeaderHeight`. Дальше выводится `…` с подсказкой. По умолчанию 3.',
  'Line limit of an `autoHeight` cell, then `…` with a tooltip; 10 by default.':
    'Предел числа строк ячейки с `autoHeight`. Дальше выводится `…` с подсказкой. По умолчанию 10.',
  "Button position in the toolbar: overrides its slot's group, order and side (ADR 0205).":
    'Позиция кнопки на панели инструментов переопределяет группу, порядок и сторону её слота (ADR 0205).',
  'Toolbar side.': 'Сторона панели инструментов.',
  "Button group: built-in or the application's own.":
    'Встроенная группа кнопок или собственная группа приложения.',
  'Order within the group.': 'Порядок внутри группы.',
  'Buttons at the bottom of the panel.': 'Кнопки внизу панели.',
  'Buttons of a panel entry.': 'Кнопки пункта панели.',
  'Unsaved-changes panel (ADR 0178, §8): the toolbar button and the popover title.':
    'Кнопка панели инструментов и заголовок всплывающей панели несохранённых изменений (ADR 0178, §8).',
  'Panel button with the number of drafts.':
    'Кнопка панели с числом черновиков.',
  'Empty panel.': 'Пустая панель.',
  'Replace the toolbar trigger and draft panel for this instance.':
    'Заменяет кнопку панели инструментов и панель черновиков для этого экземпляра.',
  "`false` — the column doesn't flash; `'direction'` — tone and arrow for up or down.":
    "При `false` колонка не подсвечивается, при `'direction'` цвет и стрелка показывают рост или снижение.",
  'Mode for columns without their own `changeFlash`; `true` by default — all data columns flash.':
    'Режим для колонок без собственного `changeFlash`. По умолчанию `true`, подсвечиваются все колонки данных.',
  'A level of a simple section: a filter condition, a sort or grouping level.':
    'Уровень простого раздела, например условие фильтра, уровень сортировки или группировки.',
  '"Descending, priority 1 of 2", the condition text.':
    'Текст условия, например «По убыванию, приоритет 1 из 2».',
  'The level is on a hidden column.': 'Уровень относится к скрытой колонке.',
  'The column or a custom level name.':
    'Колонка или собственное название уровня.',
  'Accessible name of the remove button.': 'Доступное имя кнопки удаления.',
  'A section panel: a lazy component with its own markup (ADR 0215, §3).':
    'Панель раздела с собственной разметкой, загружаемая по требованию (ADR 0215, §3).',
  'The section is active: counted in the number on the button.':
    'Активный раздел учитывается в счётчике на кнопке.',
  "Full value for the row's accessible name.":
    'Полное значение для доступного имени строки.',
  'A core key or a plugin icon with its own fallback.':
    'Ключ ядра или иконка плагина с собственным запасным вариантом.',
  'Levels of a simple section.': 'Уровни простого раздела.',
  "Place among sections: built-in ones are 10…50, authors' sections come after them.":
    'Порядок разделов. Встроенные занимают позиции 10…50, пользовательские идут следом.',
  'A custom section panel instead of levels; such a section can always be opened.':
    'Собственная панель раздела вместо уровней. Такой раздел можно открыть всегда.',
  'The owner in the debug-action channel.':
    'Владелец в канале отладки действий.',
  'Reset of a simple section — the button at the bottom right.':
    'Сброс простого раздела кнопкой внизу справа.',
  "State slices the section's button and row subscribe to.":
    'Срезы состояния, на которые подписаны кнопка и строка раздела.',
  'Short value of the row (§4).': 'Краткое значение строки (§4).',
  'The section row exists; always by default.':
    'Наличие строки раздела. По умолчанию видна всегда.',
  'A cell of a saved write: values before and after, in the column type.':
    'Ячейка сохранённой операции записи со значениями до и после в типе колонки.',
  'A row move (ADR 0222, §13).': 'Перемещение строки (ADR 0222, §13).',
  'A row added or removed before saving (ADR 0222, §13): its values and place in the list.':
    'Значения и позиция в списке строки, добавленной или удалённой до сохранения (ADR 0222, §13).',
  'The row above it; none means it is the first row.':
    'Строка выше. Если отсутствует, текущая строка первая.',
  "Row height from the content of the column's cell; `maxLines` is a custom line limit.":
    'Высота строки по содержимому ячейки колонки. Параметр `maxLines` задаёт собственный предел числа строк текста.',
  '"All" means no filter; "Empty" is an option of the boolean filter.':
    '«Все» снимает фильтр, «Пустые» выбирает вариант логического фильтра.',
  'Origin of a cancellation reported to the action log.':
    'Источник отмены для журнала действий.',
  "Renders a cell editor (bring your own, with your design system). When the column, its type and the plugin don't set one — the built-in editor for the column's base type.":
    'Отображает редактор ячейки из дизайн-системы приложения. Если колонка, её тип и плагин не задали редактор, используется встроенный редактор базового типа колонки.',
  '`cellErrors` hooks (ADR 0150): read live through `table.getHooks()`.':
    'Обработчики `cellErrors` (ADR 0150). Актуальные версии доступны через `table.getHooks()`.',
  'Column → function name; `null` — "No summary"; no key — the column\'s own function.':
    'Сопоставление колонок с именами функций. Значение `null` означает «Без итогов», отсутствие ключа оставляет функцию колонки.',
  'Column filter type (ADR 0045, §2; ADR 0047, §1; ADR 0048): a set of conditions and UI.':
    'Тип фильтра колонки (ADR 0045, §2, ADR 0047, §1, ADR 0048) задаёт набор условий и интерфейс.',
  'Value of a column filter in the `columnFilters` slice.':
    'Значение фильтра колонки в срезе `columnFilters`.',
  'Column type name: built-in or from the `dataTypes` registry.':
    'Имя встроенного типа колонки или типа из реестра `dataTypes`.',
  'A custom-format date cell value parsed into a date: `Date`, milliseconds or ISO string.':
    'Результат разбора даты пользовательского формата в ячейке. Допустимы `Date`, миллисекунды или строка ISO.',
  "Date filter: `'YYYY-MM-DD'` or `'YYYY-MM-DDTHH:mm'` (wall-clock time in the `timeZone` zone); a `null` bound of \"between\" is an open interval.":
    "Фильтр даты принимает `'YYYY-MM-DD'` или `'YYYY-MM-DDTHH:mm'` по местному времени в часовом поясе `timeZone`. Граница `null` в условии «между» снимает ограничение с этой стороны.",
  'A date preset: computed from "today" at the moment it\'s applied (ADR 0047, §3).':
    'Готовый период вычисляется относительно текущей даты в момент применения (ADR 0047, §3).',
  'Why an edit ended without saving (ADR 0040, §1).':
    'Причина завершения редактирования без сохранения (ADR 0040, §1).',
  'The active edit session or null.': 'Активный сеанс редактирования или null.',
  'Conditions without a value.': 'Условия без значения.',
  'Values of the "Columns" axis.': 'Варианты параметра «Колонки».',
  'Product trigger and settings surface in the export toolbar slot.':
    'Кнопка и панель настроек приложения в слоте экспорта на панели инструментов.',
  'Values of the "Rows" axis (ADR 0044, §2).':
    'Варианты параметра «Строки» (ADR 0044, §2).',
  'The user changed column filters (after the debounce).':
    'Пользователь изменил фильтры колонок. Обработчик вызывается после задержки ввода.',
  'Reload pinned rows for the current query.':
    'Повторно загружает закреплённые строки для текущего запроса.',
  'Bound of a numeric condition; for a `numberString` column — a decimal string (ADR 0174).':
    'Граница числового условия. Для колонки `numberString` задаётся десятичной строкой (ADR 0174).',
  'Option filter: selected values; "contains all" — only for `multiselect`.':
    'Фильтр по выбранным значениям. Условие «содержит все» доступно только для `multiselect`.',
  'Custom clipboard parsing on paste (ADR 0219, WR3): rows and cells of text, `null` cancels, a promise is a pending state with cancel; `signal` is aborted when the wait is cancelled or a new paste replaces it. `confirm()` asks the user "Paste?" in place of the pending alert: `true` pastes, `false` refuses or cancels.':
    'Разбор текста при вставке (ADR 0219, WR3). Верните строки и ячейки, `null` для отмены или промис для ожидания с возможностью отмены. При отмене или новой вставке прерывается `signal`. Вызов `confirm()` запрашивает подтверждение на месте уведомления об ожидании. Ответ `true` разрешает вставку, `false` отклоняет или отменяет её.',
  'The row selection slice: selected `id`s or "all except".':
    'Состояние выбора строк. Выбранные `id` или режим «все, кроме».',
  'The user changed the search string (after the debounce); `scope` is where the grid searches.':
    'Вызывается после изменения поисковой строки с учётом задержки. Параметр `scope` определяет область поиска.',
  'Scope of "Select all" in the header (ADR 0179): rows after filters on all pages, the current page, or all data rows, and rows hidden by a filter.':
    'Область команды «Выбрать всё» в заголовке (ADR 0179). Строки после фильтрации на всех страницах, текущая страница или все строки данных, включая скрытые фильтром.',
  'Type of the request associated with a pending or failed action. Copy, page selection and paste report failures without reverting a table slice.':
    'Вид запроса для выполняемого или завершившегося ошибкой действия. Ошибки копирования, выбора страницы и вставки передаются без отката состояния таблицы.',
  'Callback result: a promise is the data request for the new state.':
    'Результат обработчика. Промис соответствует запросу данных для нового состояния.',
  'A row transaction — the same shape as on the client (ADR 0194, §4).':
    'Транзакция строк в том же формате, что и на клиенте (ADR 0194, §4).',
  "Transaction result: applied, the window was requested again, or the branch isn't in the layout.":
    'Результат транзакции. Изменения применены, окно повторно запрошено или ветка отсутствует в текущей структуре.',
  "A plugin option with a condition: `'always'` shows the column regardless of it.":
    "Параметр плагина с условием. Значение `'always'` показывает колонку независимо от условия.",
  'Why a session ended without a result (ADR 0040, §1).':
    'Причина завершения сессии без результата (ADR 0040, §1).',
  'Build the XLSX in a Worker when the browser and the data allow it. False by default.':
    'Создаёт XLSX в Web Worker, если это позволяют браузер и данные. По умолчанию отключено.',
  'Provide the built-in menu renderer for custom actions without changing their layout.':
    'Подключает стандартное меню пользовательских действий с сохранением их расположения.',
  'Scroll to the first column.': 'Прокручивает к первой колонке.',
  'Scroll to the first row.': 'Прокручивает к первой строке.',
  "Cell state and the root's `aria-multiselectable` — as a body contribution (ADR 0170, §5).":
    'Добавляет состояние ячеек и атрибут `aria-multiselectable` корневого элемента при отображении строк (ADR 0170, §5).',
  'Feature that derives faceted row models, unique values, and min/max values for filters. These APIs are deliberately not memoized at this layer: the stock `createFaceted*` factories memoize internally (like every other stock row model), and an extra memo layer here would freeze custom factories whose data changes independently of the faceted row model. Custom factories own their memoization.':
    'Формирует фасетные модели строк, уникальные значения и границы для фильтров. Стандартные фабрики `createFaceted*` кешируют результаты самостоятельно. Дополнительный кеш мог бы скрыть изменения данных пользовательской фабрики, независимые от фасетной модели строк. Пользовательские фабрики управляют кешем самостоятельно.',
  'Feature that adds per-column filtering state, options, and column/table filter APIs.':
    'Добавляет состояние, настройки и методы фильтрации отдельных колонок и таблицы.',
  'Feature that adds column resizing state, options, and resize handlers.':
    'Добавляет состояние, настройки и обработчики изменения ширины колонок.',
  'Feature that adds column sizing state, defaults, and size measurement APIs.':
    'Добавляет состояние размеров колонок, стандартные значения и методы измерения.',
  'Gives a column with options and no sort function of its own sorting by label.':
    'Сортирует колонку со справочником по подписям, если функция сортировки не задана.',
  'Feature that adds row sorting state, defaults, and column/table sorting APIs.':
    'Добавляет состояние сортировки строк, стандартные параметры и методы сортировки колонок и таблицы.',
  'The standard set of sort functions.':
    'Стандартный набор функций сортировки.',
  'Gives a typed column with no sort function of its own sorting by type.':
    'Сортирует значения по типу колонки, если функция сортировки не задана.',
  'The `aggregationScope` column field — a feature without behavior, only a field in the feature map.':
    'Регистрирует поле колонки `aggregationScope` без дополнительного поведения.',
  'Independent aggregation feature for grouped values and root/custom-row totals.':
    'Независимая агрегация значений групп и итогов для корневых и пользовательских строк.',
  'Export trigger from dataExport().': 'Кнопка экспорта плагина dataExport().',
  "Ready-made export formats. An object, not a factory function: the barrel's factories are plugins.":
    'Готовые форматы экспорта. Экспортируются как объект, поскольку фабрики в общей точке входа предназначены для плагинов.',
  'Failure log trigger from failureLog().':
    'Кнопка журнала ошибок плагина failureLog().',
  'Matching row count from search or column filters.':
    'Число строк, соответствующих поиску или фильтрам колонок.',
  'History panel trigger from editHistory().':
    'Кнопка панели истории плагина editHistory().',
  'Loaded row count.': 'Число загруженных строк.',
  'Complete page navigation.': 'Полная панель навигации по страницам.',
  'Feature that adds pagination state and table APIs for page navigation.':
    'Добавляет состояние пагинации и методы перехода между страницами.',
  'Complete search field from quickSearch(), including hint and clear actions.':
    'Поле быстрого поиска из quickSearch() с подсказкой и очисткой.',
  'Feature that adds global filtering state, defaults, and global filter APIs.':
    'Добавляет состояние, стандартные параметры и методы глобальной фильтрации.',
  'Redo the last undone change tracked by editHistory().':
    'Повторяет последнее отменённое изменение из истории editHistory().',
  'Stable id of the row actions column.':
    'Постоянный идентификатор колонки действий строки.',
  'Stable id of the row drag handle column.':
    'Постоянный идентификатор колонки ручек перетаскивания строк.',
  'Stable id of the row expansion column.':
    'Постоянный идентификатор колонки раскрытия строк.',
  'Stable id of the row selection column.':
    'Постоянный идентификатор колонки выбора строк.',
  'Feature that adds row expansion state and APIs for expandable row trees.':
    'Добавляет состояние раскрытия строк и методы управления иерархией строк.',
  'Feature that adds column grouping state and grouped row APIs.':
    'Добавляет состояние группировки колонок и методы работы со сгруппированными строками.',
  'Selected row count.': 'Число выбранных строк.',
  'Table summary trigger.': 'Кнопка сводки таблицы.',
  'Cell attributes, the measurement probe and the root hook — as a body contribution (ADR 0170, §3).':
    'Добавляет атрибуты ячеек, измерительный элемент и хук корневого элемента при отображении строк (ADR 0170, §3).',
  "Branches of the window's rows, a layer in the indent cell and a theme attribute — as a body contribution (ADR 0170, §5).":
    'Добавляет ветви строк видимого окна, слой в ячейке отступа и атрибут темы при отображении строк (ADR 0170, §5).',
  'Undo the last change tracked by editHistory().':
    'Отменяет последнее изменение из истории editHistory().',
  'Draft actions from unsavedChanges().':
    'Действия с черновиками плагина unsavedChanges().',
  'The same regions as HTML tables (rich paste into Excel or Sheets).':
    'Те же области в формате таблиц HTML для вставки с оформлением в Excel или Google Sheets.',
  'Selection regions (`getSelectedCellRangesData()` → `[region][row][column]`) as TSV: columns separated by tabs, rows by newlines, disjoint regions by an empty line.':
    'Области выделения (`getSelectedCellRangesData()` → `[region][row][column]`) в формате TSV. Колонки разделены табуляцией, строки — переводом строки, несмежные области — пустой строкой.',
  'Open registered cell actions in the built-in or product menu.':
    'Открывает зарегистрированные действия ячейки во встроенном меню или меню приложения.',
  'Short value of a section (§4): how many are enabled and how many drafts; nothing — "none".':
    'Краткая сводка раздела (§4). Число включённых элементов и черновиков, при отсутствии — «нет».',
  'Add the export model and its toolbar widget.':
    'Подключает модель экспорта и виджет панели инструментов.',
  'Add the failure journal and its toolbar trigger.':
    'Подключает журнал ошибок и кнопку панели инструментов.',
  'Whether the regions contain at least one cell (an empty array or empty regions → no).':
    'Проверяет наличие хотя бы одной ячейки в областях. Для пустого массива или пустых областей возвращает отрицательный ответ.',
  'Select rows with an optional presentation for the header control.':
    'Выбор строк с возможностью заменить элемент управления в заголовке.',
  "A client group row isn't in the slice (ADR 0185, §1): its leaves tell whether it's selected. The fill, `aria-selected` and the checkbox read the regular row methods.":
    'Строка клиентской группы не входит в состояние выбора (ADR 0185, §1). Выбор определяется по листьям. Заливка, `aria-selected` и флажок используют стандартные методы строки.',
  'Feature that adds row selection state and APIs for row and page selection.':
    'Добавляет состояние выбора строк и методы выбора строк и страниц.',
  'Add the draft panel to the toolbar.':
    'Добавляет панель черновиков на панель инструментов.',
  'The same ordered tree and visibility commands used by the built-in Columns panel.':
    'Возвращает упорядоченное дерево и команды видимости из стандартной панели «Колонки».',
  "Subscribe to the table's localized edit history, its current position and pending steps.":
    'Подписывает на локализованную историю изменений таблицы, текущую позицию и ожидающие шаги.',
  'Read the page and invoke the same validated commands as the built-in pager.':
    'Возвращает текущую страницу и команды стандартной пагинации с проверкой параметров.',
  'Draft, applied query and commands shared with the built-in search field.':
    'Черновик, применённый запрос и общие со встроенным полем поиска команды.',
  'Options for the built-in renderer of custom action menus.':
    'Настройки встроенного отображения пользовательских меню действий.',
  'Disable the renderer supplied by this plugin.':
    'Отключает отображение меню этим плагином.',
  'An application entry (ADR 0222, §12).': 'Запись приложения (ADR 0222, §12).',
  'Target of the flash and the selection.': 'Объект подсветки и выделения.',
  'Outcome of the last draft apply (ADR 0227, §1): the alert follows it. A new apply replaces the entry.':
    'Результат последнего применения черновиков определяет уведомление (ADR 0227, §1). Следующее применение заменяет запись.',
  'The whole request failed: the reason; `refused` — all edits of the apply.':
    'Причина сбоя всего запроса. В `refused` входят все изменения из запроса.',
  'Apply id — the same `batch` as on its failures.':
    'Идентификатор применения совпадает с `batch` в связанных ошибках.',
  'Not saved.': 'Несохранённые изменения.',
  'Applies the unsaved changes again in one `onCommitEdits` call: after a whole-request failure — the same set, otherwise the refused ones. Nothing to retry — no field.':
    'Повторяет сохранение одним вызовом `onCommitEdits`. После сбоя всего запроса повторяет весь набор, иначе только отклонённые изменения. Если повторять нечего, поле отсутствует.',
  'Cell and row edits saved.': 'Сохранённые изменения ячеек и строк.',
  '"To first column" button in the status bar (ADR 0105)':
    'Кнопка «К первой колонке» в строке состояния (ADR 0105).',
  '"Back to top" button in the status bar (ADR 0082): tooltip and accessible name':
    'Подсказка и доступное имя кнопки «Наверх» в строке состояния (ADR 0082).',
  'Which buttons to show; both by default.':
    'Какие кнопки показывать. По умолчанию видны обе.',
  '`false` disables the plugin.': 'При `false` плагин отключён.',
  'Horizontal scroll (px) from which "to first column" is shown; two body widths by default.':
    'Горизонтальный порог прокрутки в пикселях для кнопки «К первой колонке». По умолчанию равен двум ширинам области данных.',
  'Body scroll (px) from which the button is shown; two body heights by default.':
    'Порог прокрутки в пикселях для показа кнопки. По умолчанию равен двум высотам области данных.',
  '`false` — parts without compression.':
    'При `false` части сохраняются без сжатия.',
  "Rows per sheet including the header (Excel's limit is 1,048,576).":
    'Число строк на листе с учётом заголовка. В Excel допустимо до 1 048 576 строк.',
  "Time zone for wall-clock date times; by default the export data's zone, otherwise the browser's.":
    'Часовой пояс для локальных даты и времени. По умолчанию берётся из данных экспорта, при отсутствии — из браузера.',
  'Date filter (ADR 0047): conditions, presets, time field, month paging':
    'Условия, предустановки, поле времени и навигация по месяцам в фильтре дат (ADR 0047).',
  'Time field (ADR 0183, PK20): hour, minute and AM/PM segments, the list button':
    'Сегменты часов, минут и AM/PM и кнопка списка в поле времени (ADR 0183, PK20).',
  'A product surface mounted while the cell context menu is open.':
    'Панель приложения, которая монтируется при открытии контекстного меню ячейки.',
  "Viewport coordinates of the pointer or the active cell's center.":
    'Координаты указателя или центра активной ячейки относительно видимой области окна.',
  'Request focus on the originating cell when dismissing with Escape.':
    'Запрашивает возврат фокуса в исходную ячейку при закрытии по Escape.',
  'A save batch: cell edits, new and removed rows.':
    'Пакет изменений для сохранения. Включает правки ячеек, новые и удалённые строки.',
  'Id of the cell write operation — a paste, clear, bulk edit (ADR 0219, §6).':
    'Идентификатор операции записи в ячейки при вставке, очистке или массовом редактировании (ADR 0219, §6).',
  'Where the operation came from; none — "Apply" of drafts (ADR 0178).':
    'Источник операции. Отсутствие значения означает применение черновиков (ADR 0178).',
  'An edit of one cell in a save batch (ADR 0178, §5).':
    'Изменение одной ячейки в пакете сохранения (ADR 0178, §5).',
  'The value currently in the data.': 'Текущее значение в данных.',
  'The typed text.': 'Введённый текст.',
  'Value in the column type.': 'Значение в типе колонки.',
  'Answer to a batch: refusals with a reason — per cell or, without `columnId`, per row; the rest is saved. `saved` — saved new rows by temporary id.':
    'Ответ на пакет изменений. Причины отказа задаются для ячеек или целых строк при отсутствии `columnId`. Остальные изменения сохранены. В `saved` находятся новые сохранённые строки по временным идентификаторам.',
  'Data of an edit that ended without saving.':
    'Сведения о редактировании, завершённом без сохранения.',
  'The current value — for `conflict`.': 'Текущее значение при `conflict`.',
  "Draft in the column type — never lost silently; `undefined` — the text doesn't parse.":
    'Черновик в типе колонки. При ошибке разбора возвращается `undefined`, исходный текст сохраняется.',
  "The server's refusal text — the draft was rejected (ADR 0041).":
    'Сообщение сервера об отклонении черновика (ADR 0041).',
  'Cell value at the start of the edit.':
    'Значение ячейки в начале редактирования.',
  'Draft as text.': 'Текст черновика.',
  'Data for committing a new cell value.':
    'Данные для подтверждения нового значения ячейки.',
  'The current value — present only if it changed from outside during the edit.':
    'Текущее значение. Передаётся только при внешнем изменении во время редактирования.',
  "The typed text; for an editor without a field — the value's text in the table's language.":
    'Введённый текст. Для редактора без поля — текстовое представление значения на языке таблицы.',
  'New value in the column type: a number, `Date`, record, array (ADR 0175, ED1).':
    'Новое значение в типе колонки — число, `Date`, запись или массив (ADR 0175, ED1).',
  '`canEditCell` — whether to show the edit button for a cell context.':
    'Предикат `canEditCell` определяет видимость кнопки редактирования для конкретной ячейки.',
  "Default cell editor; the column's and its type's `editor` take precedence (ADR 0175, ED3).":
    'Стандартный редактор ячейки. Приоритет имеют настройки `editor` колонки и её типа (ADR 0175, ED3).',
  'Commits a new cell value. A promise is a save with a pending state: the cell waits for its outcome without blocking edits of other cells (ADR 0041). A saved row in the answer — right away or as a promise — goes into the server row model cache (ADR 0139). `signal` is aborted when the user cancels the pending save (ADR 0177, §8).':
    'Подтверждает новое значение. При возврате промиса ячейка ждёт сохранения, остальные ячейки можно редактировать (ADR 0041). Сохранённая строка из ответа или результата промиса попадает в кеш серверной модели строк (ADR 0139). При отмене сохранения прерывается `signal` (ADR 0177, §8).',
  "Saves a batch of drafts in one call. A promise shows pending on the batch's cells; the answer may refuse some cells (`refused`) — they get a failure on the object, the draft stays.":
    'Сохраняет пакет черновиков одним вызовом. При возврате промиса ячейки переходят в состояние ожидания. Для отклонённых ячеек (`refused`) регистрируется ошибка объекта, черновик сохраняется.',
}
