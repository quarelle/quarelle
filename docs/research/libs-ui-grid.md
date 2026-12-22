# Внутренняя структура libs/ui и libs/grid

Предложение к [плану переноса в libs](libs-layout.md). Действует [ADR 0432](../decisions/0432-nx-source-projects.md). На первом этапе сохраняем имена проектов Nx, теги, входы и пять пакетов поставки.

## Как найти реализацию

Если убрать таблицу, останется ли у компонента самостоятельная задача? Кнопка и поле поиска остаются в ui. Кнопка панели инструментов знает о гриде и живёт в grid/rendering. Поиск по строкам использует состояние конкретного плагина и остаётся в plugins.

| Библиотека                                                                                                    | Как искать код                                                                            | Что применимо здесь                                                                           |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [React Aria Components](https://github.com/adobe/react-spectrum/tree/main/packages/react-aria-components/src) | Button, ComboBox и DatePicker лежат рядом                                                 | Один уровень поиска по имени контрола                                                         |
| [Base UI](https://github.com/mui/base-ui/tree/master/packages/react/src/combobox)                             | Внутри Combobox выделены input, item, chips, popup и другие части                         | Вводить подпапки там, где действительно есть собственная реализация части                     |
| [TanStack Table](https://github.com/TanStack/table/tree/main/packages/table-core/src)                         | Ядро, возможности и типы разделены внутри table-core                                      | Разделять модель таблицы и отображение. У нас движок также включает React-хуки                |
| [MUI X](https://github.com/mui/mui-x/tree/master/packages/x-data-grid/src)                                    | Отдельные components, hooks, models, locales                                              | Разделить движок, рендеринг и локализацию. Хуки одного компонента оставить рядом с ним        |
| [AG Grid](https://github.com/ag-grid/ag-grid/tree/latest/packages/ag-grid-community/src)                      | В одном пакете соседствуют columnResize, headerRendering и другие функциональные каталоги | Группировать по задаче внутри крупных проектов. Возможности плагинов оставить у их владельцев |

Устройство этих каталогов не определяет границы кэша Nx. Для этого нужны фактические связи исходников и входы задач.

## UI

У каждого из 33 проектов свой каталог непосредственно под libs/ui. Ниже строки сгруппированы только для чтения. Дополнительные уровни basic, composite и shared усложнят поиск и продублируют классификацию в тегах.

| Назначение                           | Каталоги                                                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Оформление и подключение компонентов | bindings, theme, icons, ring-states, button-states                                                             |
| Действия                             | button, icon-button, text-link                                                                                 |
| Ввод и формы                         | form, field, numeric-field, search-field, calendar                                                             |
| Выбор и списки                       | selection-model, selection, checkbox, radio, switch, segments, list-box, select-trigger, select, combobox, tag |
| Панели и строки                      | popup, tooltip, list-item                                                                                      |
| Обратная связь                       | alert, bubble, skeleton, spinner, stub, load-more-error                                                        |

Для небольшого проекта достаточно одного уровня с исходниками.

```text
libs/ui/button/
  project.json
  src/
    Button.tsx
    ButtonContext.ts
    Button.module.css
    tokens.css
    index.ts
  test/                  при наличии собственных тестов
```

Для трёх крупных семейств проверены следующие локальные подпапки. Они не требуют новых project.json. [Уточнение границ и карта всех 86 файлов](libs-ui-families.md) учитывает также потребителей за пределами семейств.

| Проект              | Подпапки в src                                                              | Почему так                                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| field, 28 файлов    | control, layout, editing, search, text, text-area, text-area-popover, phone | Телефон использует поиск. Раскрывающееся поле использует TextArea. Field, разметка и взаимодействие с формой нужны нескольким контролам                                |
| calendar, 18 файлов | date, time, date-time, segments                                             | DateTime использует обе части. В segments входят useSegmentEdit и useSegmentValidation. timeValue отвечает за значение времени. dateSegments нужен также calendarDates |
| popup, 40 файлов    | surface, scroll, items, results, levels, panel, menu, popover, panel-stack  | Все три используют базовые части панели. ActionMenu.module.css используется также в PopupLevels и остаётся на общем уровне                                             |

Два случая, где имя файла вводит в заблуждение.

- Внутренний Field/SearchField обслуживает грид и публичное поле. Его место в field/src/search. Обёртка для Form живёт в search-field/src, а QuickSearch остаётся у плагина. Отдельного проекта input сейчас нет.
- DateField импортирует TimeField.module.css. Граф допускает направление date → time. Чтобы стили даты стали независимыми, сначала нужно определить применяемые обоими полями правила сегментов. Перенос CSS целиком скроет связь.

Для текущего bindings подготовлено [распределение всех десяти файлов](libs-ui-bindings.md). Вариант с пятью проектами UI и одним React-адаптером заменяет прежнюю рекомендацию переносить bindings целиком.

## Grid

Пять соседних проектов. В дереве показаны примеры размещения, предварительные подпапки движка и рендеринга не образуют новых границ Nx.

```text
libs/grid/
  types/src/               базовые типы таблицы
  labels/src/              словари и разрешение подписей
  localization-react/src/  подключение подписей к React
  engine/src/
    assembly/              useCreateTable, commonFeature, createColumns
    extensions/            definePlugin, createSlots, pluginSet
    rows/                  rowEngine, rowSource, rowTransactions
    columns/               columnNodes, displayColumns, headerGroups
    navigation/            keyboardNavigation, scrollToRow
    viewport/              virtualization, fastScroll
    actions/               actions, failures, drafts
  rendering/src/
    DataGrid.tsx
    header/                Head, HeadRow, HeadCell, headerActions
    body/                  Body, BodyRow, BodyCell
    footer/                Footer, FooterCell
    toolbar/               Toolbar
    status-bar/            StatusBar
    settings/              ViewSettings, Shortcuts
    theme/                 оформление области таблицы
```

Прямые импорты среди пяти проектов, включая типы, идут от потребителя к зависимости.

```text
rendering          → engine, types, labels
engine             → types, labels, localization-react
localization-react → labels
```

Подключение UI остаётся в rendering. Импорты из engine в ui отсутствуют. Направление между проектами проверяют Nx и ESLint. Внутренние папки нужны для навигации и сами по себе не вводят запрет импортов.

## Что проверено на графе

Использован снимок audit-module-map из 1052 файлов. Для каждого пути выбран самый глубокий корень из sourceCatalog. Учтены код, типы и стили, исключена агрегация tokens.css в общей теме. Проверялись группы с взаимной достижимостью по импортам.

- В 230 файлах UI проверено разбиение трёх семейств из таблицы. Внутри каждого связи между предложенными группами однонаправленные. Если отнести ActionMenu.module.css к menu, возникает обратная связь из PopupLevels.
- В engine (172 файла) и rendering (145 файлов) циклов между отдельными файлами внутри каждого проекта не найдено. Если каждую **существующую** подпапку первого уровня и оставшиеся корневые файлы считать отдельными проектами, в engine возникает одна циклическая группа из 15 частей. В rendering образуется группа из пяти частей — корень, headerActions, Shortcuts, Toolbar и ViewSettings. Это эксперимент с текущими каталогами. Для будущих подпапок дерева выше самостоятельность не проверялась.

## Перенос

1. Перенести combobox как один проект. Проверить граф, экспорт, стили, декларации и попадание четырёх остальных сборок в кэш при локальной правке реализации.
2. Вынести вложенные selection-model, labels и localization-react до переноса их родительских проектов. Переместить оставшиеся проекты с сохранением путей внутри каждого src.
3. Отдельными изменениями упорядочить внутренние подпапки семейств и грида. При выделении очередного проекта проверять отсутствие циклов и наличие конкретной причины для независимого контроля импортов или тестов.

Собственные тесты проекта идут в test рядом с src. Проверки через composeStories остаются в соответствующем Storybook. Проверки взаимодействия нескольких проектов и потребления архивов остаются в корневом tests. Публичные входы и упаковка живут в packages.
