# Каталог компонентов Quarelle

[Стандарт и порядок ревью](README.md) · [Пример гайда](components/Button.md)

Каждая строка ведёт к историям компонента и содержит его собственный сценарий проверки.
Пустой флажок означает, что комплект документации ещё предстоит собрать при ревью.
Отметка означает наличие гайда, Docs и переводов. Решение о принятии компонента остаётся за автором.
Для нового компонента сразу добавьте отмеченную строку со ссылкой на гайд по образцу Button.

Порядок ревью совпадает с деревом Storybook. Сначала пройдите UI Kit, затем Grid UI.
Раздел определяется задачей компонента. Например, IconButton вызывает команду в любом интерфейсе,
а ExpandButton раскрывает строку таблицы. Общие иконки и локализация на выбор раздела не влияют.
Наличие публичного экспорта проверяйте отдельно при ревью.

## UI Kit

Общая настройка языка для всего каталога — [UiLocaleProvider](components/UiLocaleProvider.md) · [Пример в Standards / Content](../../apps/storybook-ui/stories/standards/content.stories.tsx).

Самостоятельные элементы интерфейса, которые можно использовать вне таблицы.

Для [сравнения длинных подписей](README.md) откройте Long label у Button, Label у Checkbox, RadioGroup и Switch, Composition у CheckboxGroup и Label overflow у Segments и SegmentedLinks. Сравните один и тот же текст при достаточной и ограниченной ширине. Нажмите на последнюю строку перенесённой подписи. Переведите фокус на сокращённую подпись с клавиатуры и проверьте, что виден полный текст.

### Базовые кнопки и ссылки

- [x] [Button](../../apps/storybook-ui/stories/UI.Button.stories.tsx) · [Гайд](components/Button.md) — Сравните Outline, Ghost и Overlay в Variants и Links. В Danger сравните красную подсветку при наведении на все три варианта, затем запустите удаление в каждом оформлении и проверьте независимость ожидания. Проверьте блокировку повтора в Pending и открытие панели в Busy. В Composition сравните `start`, `end` и их сочетание. В Keyboard нажмите Enter и пробел.
- [x] [IconButton](../../apps/storybook-ui/stories/UI.IconButton.stories.tsx) · [Гайд](components/IconButton.md) — Сравните восемнадцать сочетаний оформления, формы и размера. Сравните значки 16 px в обычных кнопках, 14 px в компактных и 12 px в xs. У xs проверьте область нажатия 24 × 24 px. Положение точки и счётчика относительно значка должно сохраняться. Проверьте независимый запуск в каждой строке Variants и Danger. В Danger сравните подсветку при наведении на все три варианта. В Active и Active — icon переключите звезду и сравните точку с заливкой. Для 100 фильтров проверьте «99+» и точное число в подсказке. В Overlay добавьте иллюстрацию в избранное и уберите её из избранного. В Keyboard проверьте подсказку и переключение с клавиатуры. В Pending проверьте положение спиннера. В Busy откройте панель во время выгрузки. В Long label сравните длинное имя и отдельную подсказку с именем файла во всех трёх размерах. Проверьте Tab и Escape.
- [x] [TextLink](../../apps/storybook-ui/stories/UI.TextLink.stories.tsx) · [Гайд](components/TextLink.md) — Сравните Default и Muted отдельно и внутри одной и той же фразы. Насколько заметна ссылка «Лицензия MIT» среди обычного текста? Наведите указатель, затем пройдите по ссылкам клавишами Tab и Shift+Tab. В Hover and keyboard focus проверьте смену цвета при наведении и переход подчёркивания между ссылками по Tab. В Muted сравните ссылки футера. В Label overflow сравните фразу и адрес при полной ширине и при 200 px. По Tab проверьте подчёркивание каждой строки.
- [x] [Bubble](../../apps/storybook-ui/stories/UI.Bubble.stories.tsx) · [Гайд](components/Bubble.md) — В Overflow сравните размер счётчика и точки при переносе соседней подписи. В Compact сравните тысячи и миллионы на двух языках. В Limit смените знак и сравните пороги 99, 999 и вывод без ограничения. В Dot переключите фильтр. В Count добавьте сотый фильтр и сравните «100» и «99+». Проверьте точное число в подсказке и доступном имени. В Variants сравните четыре тона на светлом и тёмном фоне.
- [x] [Tag](../../apps/storybook-ui/stories/UI.Tag.stories.tsx) · [Гайд](components/Tag.md) — В Variants сравните статичную и удаляемую метки. В Removal удалите и верните тег, проверьте перенос между строками и уменьшенное движение. В Fixed оставьте только закреплённые теги. В Keyboard проверьте стрелки, удаление и выход по Tab. В Overflow нажмите → с кнопки удаления «Казани». При ширине 180 px фокус раскроет название закреплённого склада, при 480 px пропустит его.
- [x] [Tooltip](../../apps/storybook-ui/stories/UI.Tooltip.stories.tsx) · [Гайд](components/Tooltip.md) — В Playground проверьте Escape до появления подсказки. В Truncated text расширьте строку под фокусом до исчезновения обрезки. В Variants перейдите по Tab на одну кнопку и наведите указатель на другую. После ухода указателя первая подсказка не возвращается. В Open закройте подсказку и проверьте повторное наведение. В Interactive выделите код. В Anchor и Follow cursor сравните привязку к значку и указателю. В Placement отключите коррекцию у края окна. В Long press удерживайте кнопку полсекунды. В Truncated text сравните короткое имя, длинное и имя без пробелов. В Appearance проверьте перенос одного текста при разной ширине со стрелкой и без неё. Проверьте Tab, Escape и тему всплывающего слоя.

### Выбор и навигация

В Long option labels у ListBox, Select и Combobox сравните названия складов при двух ширинах. Перейдите стрелками к сокращённому варианту и проверьте Escape до выбора. В Long selected values у Combobox сравните выбранные названия до фокуса и при поиске, проверьте доступ к полному тексту и кнопкам удаления.

- [x] [Checkbox](../../apps/storybook-ui/stories/UI.Checkbox.stories.tsx) · [Гайд](components/Checkbox.md) — Сравните 12 пар с подписью и без неё. Проверьте общую подсветку, переключение по тексту, промежутку и пробелом, доступное имя и частичный выбор. Проверьте исправление ошибки и пропуск индикатора при Tab.
- [x] [CheckboxGroup](../../apps/storybook-ui/stories/UI.CheckboxGroup.stories.tsx) · [Гайд](components/CheckboxGroup.md) — Проверьте вложенную разметку, Tab и пробел, замену одного из двух вариантов, снижение максимума, отправку и сброс формы. В Typed values сравните ключи выбора и отправленные строки.
- [x] [RadioGroup](../../apps/storybook-ui/stories/UI.RadioGroup.stories.tsx) · [Гайд](components/RadioGroup.md) — Выберите формат по подписи и стрелками. Проверьте пропуск недоступного XLSX, фокус без изменения выбора, независимость групп и повторный выбор. В Typed values сравните ключи выбора и отправленные строки.
- [x] [Switch](../../apps/storybook-ui/stories/UI.Switch.stories.tsx) · [Гайд](components/Switch.md) — Включите секунды по подписи и пробелом. Сравните оба положения в каждом режиме.
- [x] [Segments](../../apps/storybook-ui/stories/UI.Segments.stories.tsx) · [Гайд](components/Segments.md) — Переключите формат стрелками и проследите за движением рамки. Проверьте пропуск JSON, блокировку всей группы и подсказку длинной подписи при наведении, фокусе и удержании без выбора.
- [x] [SegmentedLinks](../../apps/storybook-ui/stories/UI.SegmentedLinks.stories.tsx) · [Гайд](components/SegmentedLinks.md) — Переведите фокус клавишей Tab, откройте ссылку клавишей Enter. Сравните текущую страницу, раздел и адрес вне списка. При открытии новой вкладки выделение на исходной странице должно сохраниться.
- [x] [ListBox](../../apps/storybook-ui/stories/UI.ListBox.stories.tsx) · [Гайд](components/ListBox.md) — Сравните одиночный и множественный выбор. Перемещайтесь стрелками, найдите склад и очистите поиск. Проверьте End в длинном списке и замену пункта при точном количестве. В Server search найдите Москву по MSK. В Load more прокрутите до конца и повторите неудачную дозагрузку.

### Ввод и даты

В Overflow сравните полную и ограниченную ширину, затем измените значение. У Select и Combobox двигайте ползунок. Проверьте, как переносятся подписи и меняется число скрытых значений. У TextArea откройте также Popover и проверьте редактирование в обеих строках.

- [x] [Field](../../apps/storybook-ui/stories/UI.Field.stories.tsx) · [Гайд](components/Field.md) — Проверьте ввод и Controls в обе стороны. В Composition проверьте значок и подсказку, в Actions измените количество кнопками. В Invalid исправьте 100 на 12. Сравните фокус и копирование в Read only и Disabled. В Overflow проверьте значение и действия в узком поле.
- [x] [Form](../../apps/storybook-ui/stories/UI.Form.stories.tsx) · [Гайд](components/Form.md) — В Validation исправьте две ошибки. В Variants сравните приглашение и сохранение черновика.
- [x] [TextField](../../apps/storybook-ui/stories/UI.TextField.stories.tsx) · [Гайд](components/TextField.md) — В Events сравните ввод, Escape и Enter. В Validation исправьте адрес. В Form проверьте отправку и сброс без подтверждения правки. В Overflow проверьте подсказку и каретку.
- [x] [SearchField](../../apps/storybook-ui/stories/UI.SearchField.stories.tsx) · [Гайд](components/SearchField.md) — Сравните поиск при вводе и по Enter. Проверьте очистку, отправку и сброс формы.
- [x] [TextArea](../../apps/storybook-ui/stories/UI.TextArea.stories.tsx) · [Гайд](components/TextArea.md) — В Auto size сравните высоту полей при наборе и удалении текста. В Events проверьте Enter, Escape и Tab. В Form проверьте переносы и сброс без подтверждения правки, в Overflow — прокрутку. В Popover сравните ввод, подтверждение и отмену в TextAreaPopover.
- [x] [PhoneField](../../apps/storybook-ui/stories/UI.PhoneField.stories.tsx) · [Гайд](components/PhoneField.md) — В Country проверьте +1 и +1 416, поиск и ручной выбор. В Paste вставьте добавочный номер и снимите ошибку по Escape. В Events сравните ввод и подтверждение, в Form проверьте сброс.
- [x] [NumberField](../../apps/storybook-ui/stories/UI.NumberField.stories.tsx) · [Гайд](components/NumberField.md) — В Events сравните ввод, Escape и Enter. Проверьте шаг до границы и режим целых чисел. В Percent сравните долю и процентное значение. В Composition и Custom unit проверьте единицу при вводе. В Overflow проверьте значение и действия в узком поле.
- [x] [DecimalField](../../apps/storybook-ui/stories/UI.DecimalField.stories.tsx) · [Гайд](components/DecimalField.md) — В Exact step прибавьте сотую и верните исходную сумму. Сравните конечные нули, региональные форматы и шаг для JPY, USD и KWD. В Percent сравните долю и процентное значение. В Composition и Custom unit проверьте единицу при вводе. В Overflow проверьте значение и действия в узком поле.
- [x] [Select](../../apps/storybook-ui/stories/UI.Select.stories.tsx) · [Гайд](components/Select.md) — В Long selected values сравните один и несколько выбранных складов при трёх ширинах. Проверьте Tab, открытие списка и возврат по Escape. В Overflow измените ширину. Сравните оба режима с поиском и без него. Проверьте замену при точном количестве и End на 10 000 строках. В Server search найдите Москву по MSK. Проверьте Pending. В Load more прокрутите до конца и повторите неудачную дозагрузку.
- [x] [Combobox](../../apps/storybook-ui/stories/UI.Combobox.stories.tsx) · [Гайд](components/Combobox.md) — В Single замените текст и нажмите Escape. В Multiple удалите тег с клавиатуры. В Fixed закрепите склад, в Limits отправьте форму, в Overflow удерживайте счётчик без входа в поиск. Коротким касанием откройте поиск и проверьте прокрутку тегов. В Server search найдите Москву по MSK. Проверьте Pending. В Load more прокрутите до конца и повторите неудачную дозагрузку.
- [x] [SelectTrigger](../../apps/storybook-ui/stories/UI.SelectTrigger.stories.tsx) · [Гайд](components/SelectTrigger.md) — В Overflow сравните Outline и Ghost по ширине названия и при 164 px. Проверьте подсказку по Tab, смените язык во всех примерах одним выбором. В Busy откройте список, в Pending проверьте блокировку.
- [x] [TimeField](../../apps/storybook-ui/stories/UI.TimeField.stories.tsx) · [Гайд](components/TimeField.md) — Сравните форматы в Variants. В Events проверьте смену сегментов, выбор из списка, Enter, Escape и выход из поля. В Overflow проверьте период суток и кнопку.
- [x] [DateField](../../apps/storybook-ui/stories/UI.DateField.stories.tsx) · [Гайд](components/DateField.md) — В Date tooltips сравните доступное 11 марта и заблокированное 13 марта. В Events выберите день и подтвердите его по Enter. В Loading введите дату другого месяца до ответа сервера.
- [x] [DateTimeField](../../apps/storybook-ui/stories/UI.DateTimeField.stories.tsx) · [Гайд](components/DateTimeField.md) — В Empty начните со времени. В Events измените день и минуты до подтверждения. В Invalid сравните список и ручной ввод.
- [x] [DateRangeField](../../apps/storybook-ui/stories/UI.DateRangeField.stories.tsx) · [Гайд](components/DateRangeField.md) — В Empty выберите обе даты, в Open range дополните окончание 18 марта датой до или после него. В Events сравните Enter и Escape, в Date tooltips попробуйте период через 13 марта.
- [x] [DateTimeRangeField](../../apps/storybook-ui/stories/UI.DateTimeRangeField.stories.tsx) · [Гайд](components/DateTimeRangeField.md) — В Empty выберите обе даты и время под календарём. В Open range проверьте, что при выборе 22 марта период заканчивается 22 марта в 11:30. В Invalid сравните доступность 17:00 для начала и окончания. В Overflow проверьте перенос.
- [x] [Calendar](../../apps/storybook-ui/stories/UI.Calendar.stories.tsx) · [Гайд](components/Calendar.md) — В Date tooltips сравните доступное 11 марта и заблокированное 13 марта. В Today сравните фокус, сегодняшний и выбранный день. В Range продлите интервал через границу месяца. В Loading нажмите Page Down на 12 марта и проверьте фокус на 11 апреля после ответа. Перелистните несколько месяцев до ответа. Проверьте, что при загрузке можно листать месяцы, а выбор дат заблокирован. В Locale сравните начало недели, переключитесь с сентября на май и проверьте, что стрелки остаются на месте во всех трёх календарях.

### Всплывающие панели и меню

В Long label у Menu переключите настройку нажатием на последнюю строку команды. У ListItem проверьте заголовок и кнопку избранного по отдельности. У NavigationItem проверьте перенос рядом с текущим значением и возврат из раздела.

[Маршрут ревью](../research/ui-popover-audit.md#маршрут-ревью) · [Правила наполнения](composition.md#наполнение-поповеров)

- [x] [Popover](../../apps/storybook-ui/stories/UI.Popover.stories.tsx) · [Гайд](components/Popover.md) — Сравните состав Variants, в Form проверьте отмену и сохранение, в Sizing — прокрутку и изменение высоты окна. Сравните отступы с заголовком и действиями и без них. В Long title and actions сравните перенос кнопок и область прокрутки. В Nested закройте уровни по Escape. В Focus return проверьте прокрутку расписания и возврат фокуса после бронирования.
- [x] [Menu](../../apps/storybook-ui/stories/UI.Menu.stories.tsx) · [Гайд](components/Menu.md) — проверьте команды, подписи групп, разделитель, клавиатуру, независимые настройки, масштаб, вложенные разделы и повтор загрузки. Сравните высоту строк при загрузке раздела и после неё. В Actions запустите команду и проверьте спиннер в конце строки. В Section changes открепите последний документ, в Focus return проверьте прокрутку и архивацию.
- [x] [ListItem](../../apps/storybook-ui/stories/UI.ListItem.stories.tsx) · [Гайд](components/ListItem.md) — проверьте независимость основной и дополнительной кнопок мышью и с клавиатуры.
- [x] [NavigationItem](../../apps/storybook-ui/stories/UI.NavigationItem.stories.tsx) · [Гайд](components/NavigationItem.md) — проверьте переход, возврат, доступность с клавиатуры и подсказку длинного значения.
- [x] [PanelStack](../../apps/storybook-ui/stories/UI.PanelStack.stories.tsx) · [Гайд](components/PanelStack.md) — проверьте путь, возврат фокуса и прокрутки, сохранение введённого значения. В Long titles and navigation сравните перенос названий и возврат из раздела в низкой панели.

### Сообщения и подтверждения

- [x] [Alert](../../apps/storybook-ui/stories/UI.Alert.stories.tsx) · [Гайд](components/Alert.md) — проверьте тоны, оба ответа при подтверждении, повтор, закрытие, перенос текста и паузу таймера.
- [x] [Stub](../../apps/storybook-ui/stories/UI.Stub.stories.tsx) · [Гайд](components/Stub.md) — Сравните размеры в Variants. Проверьте EmptyState в Playground и повтор LoadErrorState в With action. В Long text and actions сравните перенос заголовка и кнопки, пройдите по описанию и действию с Tab и Escape. В Responsive проверьте скрытие рисунка по обеим осям.

### Загрузка

- [x] [Skeleton](../../apps/storybook-ui/stories/UI.Skeleton.stories.tsx) · [Гайд](components/Skeleton.md) — сравните формы с волной и без, проверьте положение содержимого после загрузки.
- [x] [Spinner](../../apps/storybook-ui/stories/UI.Spinner.stories.tsx) · [Гайд](components/Spinner.md) — В Accessible name сравните самостоятельный индикатор и сообщение с видимым текстом. В Long label проверьте перенос имени файла при 180 px, положение индикатора у первой строки и один статус на сообщение.

## Grid UI

Компоненты для действий, состояний и раскладки грида.

### Поиск

### Действия в гриде

- [ ] [Команды тулбара](../../apps/storybook-grid/stories/DataGrid.Panels.Toolbar.stories.tsx) — Подмена команд, ожидание и недоступность кнопки.
- [ ] [Сортировка](../../apps/storybook-grid/stories/DataGrid.Columns.Sorting.stories.tsx) — Смените направление сортировки. Различимы ли стрелка и номер приоритета одновременно?
- [ ] [Закрепление](../../apps/storybook-grid/stories/DataGrid.Columns.Pinning.stories.tsx) — Проверьте направление закрепления и понятность обратного действия.
- [ ] [Группировка](../../apps/storybook-grid/stories/DataGrid.Rows.Grouping.stories.tsx) — Проверьте, как отличить сгруппированное поле от доступного для группировки.
- [ ] [Раскрытие ветки](../../apps/storybook-grid/stories/DataGrid.Rows.Expanding.stories.tsx) — Проверьте поворот шеврона, стабильный отступ при загрузке детей и отсутствие кнопки у листа.

### Сообщения и загрузка

- [ ] [Причина ошибки](../../apps/storybook-grid/stories/DataGrid.DataLoading.ServerActions.stories.tsx) — Проверьте подсказку ошибки фильтра по фокусу и отметку скрытой колонки в настройках.
- [ ] [Подтверждение сброса](../../apps/storybook-grid/stories/DataGrid.Panels.UnsavedChanges.stories.tsx) — Проверьте фокус и оба ответа при потере изменений.
- [ ] [CellIssue](../../apps/storybook-grid/stories/UI.CellIssue.stories.tsx) — Сравните несохранённое изменение и ошибку. Откройте подробности и верните фокус в ячейку.
- [ ] [Ошибка дозагрузки](../../apps/storybook-grid/stories/DataGrid.DataLoading.InfiniteScroll.stories.tsx) — Проверьте длинную причину и повтор с клавиатуры.
- [ ] [Счётчики статуса](../../apps/storybook-grid/stories/DataGrid.Panels.StatusSlots.stories.tsx) — Измените ширину таблицы и сравните полные и короткие подписи.
- [ ] [Загрузка тулбара](../../apps/storybook-grid/stories/DataGrid.Panels.Toolbar.stories.tsx) — Сравните позиции поиска и кнопок до и после прихода данных.
- [ ] [Обновление данных](../../apps/storybook-grid/stories/DataGrid.DataLoading.Refresh.stories.tsx) — Сравните таблицу в покое и при обновлении. Проверьте повтор в Load error.

### Геометрия и перетаскивание

- [ ] [Ветви дерева](../../apps/storybook-grid/stories/DataGrid.Rows.Dragging.stories.tsx) — Проверьте стыки, последнюю ветвь и выравнивание кнопки раскрытия.
- [ ] [Изменение ширины](../../apps/storybook-grid/stories/DataGrid.Columns.Resizing.stories.tsx) — Проверьте курсор на границе, ширину при перетаскивании и отсутствие ручки у фиксированной колонки.
- [ ] [Перенос строк](../../apps/storybook-grid/stories/DataGrid.Rows.Dragging.stories.tsx) — Проверьте появление ручки и перенос строки через меню и перетаскиванием.
- [ ] [Перенос колонок](../../apps/storybook-grid/stories/DataGrid.Columns.Dragging.stories.tsx) — Сравните ручку с границей изменения ширины. Закрепите колонку и проверьте, что ручка исчезла.
- [ ] [Маркер выделения](../../apps/storybook-grid/stories/DataGrid.Cells.Selection.stories.tsx) — Проверьте квадратную и круглую формы, захват углов и заполнение.
