# Границы Field, Calendar и Popup

Предложение к [структуре libs/ui](libs-ui-grid.md). Сохраняем три проекта Nx и существующие пакеты поставки. В таблицах указаны пути относительно src каждого проекта. Точка означает корень исходников. Вложенные каталоги не получают собственных сборок и публичных входов.

## Field — общая основа ввода и текстовые редакторы

[Base UI](https://github.com/mui/base-ui/tree/master/packages/react/src) выделяет Field, Input и Form. Внутри [Field](https://github.com/mui/base-ui/tree/master/packages/react/src/field) есть собственные части для контрола и его описания. В [Mantine TextInput](https://github.com/mantinedev/mantine/blob/master/packages/%40mantine/core/src/components/TextInput/TextInput.tsx) конкретный тип ввода делегирует работу InputBase. В нашей библиотеке эту границу уже проводят Field и FieldLayout. Добавление ещё одного Input продублирует существующую роль.

| Внутри ui-field   | Файлы                                                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| control           | Field.module.css, Field.tsx, FieldContext.ts, FieldError.module.css, fieldProps.ts, tokens.css |
| layout            | FieldLayout.module.css, FieldLayout.tsx, useFieldMessage.ts                                    |
| → ui-form/src     | useFieldForm.ts                                                                                |
| editing           | useClearFocus.ts, useClippedValue.ts                                                           |
| search            | SearchField.tsx, SearchMatch.module.css, SearchMatch.tsx                                       |
| text              | textProps.ts, useTextControl.ts                                                                |
| .                 | TextField.tsx                                                                                  |
| text-area         | TextArea.module.css, TextArea.tsx, TextAreaContext.ts                                          |
| text-area-popover | TextAreaPopover.module.css, TextAreaPopover.tsx                                                |
| phone             | countryFlagLoader.ts, phoneAdapter.ts, PhoneCountry.tsx, PhoneField.module.css, PhoneField.tsx |

- control содержит базовый контрол и его контракт. layout размещает подпись, описание и ошибку. Числовые поля и выбор могут использовать эти части без зависимости от PhoneField.
- text обслуживает TextField и TextArea. Текстовый черновик не должен зависеть от раскрытия TextAreaPopover, телефонного справочника или поиска.
- search содержит внутреннее поле и подсветку совпадений. Подсветка нужна также спискам без поля поиска. Сохраняем прямой вход в SearchMatch. Публичный ui-search-field добавляет поведение формы, QuickSearch управляет запросом таблицы. Это три разных потребителя одной реализации согласно [ADR 0481](../decisions/0481-public-search-field.md).
- useFieldForm отвечает за сброс формы. Его импортируют восемь файлов, включая CheckboxGroup, Radio, Switch и числовой редактор. Предлагается передать его существующему ui-form рядом с validation.ts, сохранить поставку через plugins-runtime и обновить разрешённые входы. Перемещение внутри libs не должно переносить Form.tsx в зависимости плагинов.

## Calendar — выбор дня, ввод по сегментам и составные поля

В React Aria [DateField и TimeField](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria-components/src/DateField.tsx) делят механизм сегментов. [DatePicker](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria-components/src/DatePicker.tsx) связывает поле, календарь и Popover. У нас выбор дня и ввод времени также подключаются в гриде независимо по [ADR 0480](../decisions/0480-grid-calendar-time-roles.md).

| Внутри ui-calendar | Файлы                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| .                  | Calendar.module.css, Calendar.tsx, calendarDates.ts, calendarLocale.ts, calendarTypes.ts, dateSegments.ts, index.ts, tokens.css |
| segments           | useSegmentEdit.ts, useSegmentValidation.tsx                                                                                     |
| time               | TimeField.module.css, TimeField.tsx                                                                                             |
| .                  | timeValue.ts                                                                                                                    |
| date               | DateField.module.css, DateField.tsx, DateRangeField.tsx                                                                         |
| date-time          | DateTimeField.tsx, DateTimeRangeField.tsx                                                                                       |

- Calendar работает с календарными днями. dateSegments нужен для calendarDates. Вынесение его внутрь редактора даты создаст обратную зависимость.
- timeValue читает и форматирует часы. DateField и DateRangeField используют его в общей логике составных значений. У него нет импортов. Для работы со временем в черновике не требуется загружать компонент TimeField.
- В DateField остаётся прямая зависимость от TimeField.module.css. Оба контрола используют field, open, segment и segments. Предлагается выделить эти правила вместе с зависимыми селекторами в segments, оставив column, columns и option у списка времени. Проверить порядок стилей, фокус, режим чтения и узкие поля.
- date-time собирает ввод даты и времени. Импорты из date и time обратно в date-time запрещать при дальнейшем разделении. Переписывание модели черновика не входит в перенос.

## Popup — общие механизмы всплывающих панелей

В [Base UI](https://github.com/mui/base-ui/tree/master/packages/react/src) Menu и Popover имеют отдельные каталоги. [Mantine Menu](https://github.com/mantinedev/mantine/blob/master/packages/%40mantine/core/src/components/Menu/Menu.tsx) строится на Popover. Для нас подходит общий нижний уровень PopupSurface. Его уже используют редакторы, списки и фильтры. У публичных Menu и Popover разные правила клавиатуры и фокуса.

| Внутри ui-popup | Файлы                                                                                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| surface         | finalFocus.ts, nestedPopup.ts, offset.ts, Popup.module.css, PopupSurface.tsx, PortalLanguage.tsx, tokens.css, usePopupExit.ts, useTriggerWidth.ts           |
| scroll          | centerSelected.ts, scrollFade.module.css, useScrollFade.ts                                                                                                  |
| items           | ItemButton.tsx, PopupGroup.module.css, PopupGroup.tsx, PopupItem.module.css, PopupItem.tsx                                                                  |
| results         | PopupEmptyState.tsx, PopupSearchResults.tsx, PopupSkeletonRows.module.css, PopupSkeletonRows.tsx                                                            |
| levels          | ActionMenu.module.css, NavigationItemContext.ts, navigationItemProps.ts, PopupLevels.module.css, PopupLevels.tsx, PopupNavItem.module.css, PopupNavItem.tsx |
| panel           | PopupPanel.tsx, usePanelBody.ts                                                                                                                             |
| popover         | Popover.tsx, PopoverSurfaceContext.ts                                                                                                                       |
| menu            | Menu.tsx, MenuGroupLabelContext.ts, MenuItemContentContext.ts, MenuParts.tsx, MenuSections.tsx, MenuSurfaceContext.ts                                       |
| panel-stack     | PanelStack.module.css, PanelStack.tsx                                                                                                                       |

- surface отвечает за положение, вложенность, портал и завершение закрытия. scroll обслуживает прокрутку. items содержит базовые строки и группы. Списки должны иметь возможность импортировать их без Menu и PanelStack.
- results показывает результаты поиска, пустое состояние и скелеты. Запросами и загрузкой по-прежнему управляет потребитель.
- levels предоставляет навигацию и переходы. panel собирает заголовок, тело и действия. Menu, Popover и PanelStack используют нужные им части независимо друг от друга.
- В таблице ActionMenu.module.css временно отнесён к levels из-за использования в PopupLevels. Если поместить весь файл в menu, получится цикл menu ↔ levels. При миграции разделить правила переходов и специфичные для меню trigger и popup, обновить прямые импорты грида и плагинов. Проверить переход вперёд и назад в обоих потребителях и прерывание анимации.

## Результаты моделирования

На снимке audit-module-map распределены 28 + 18 + 40 файлов. Внутри каждого семейства при предложенной группировке нет циклов по коду, типам и стилям. Агрегация tokens.css общей темой учитывается отдельно согласно [ADR 0432](../decisions/0432-nx-source-projects.md).

На уровне этих трёх проектов calendar использует field и popup, field использует popup. Обратных импортов нет. При моделировании смены владельца useFieldForm граф из 97 проектов остаётся ацикличным, число прямых связей снижается с 533 до 531. Модель меняет принадлежность файла, сохраняя его импорты. Она не проверяет сборку CSS, реальные границы загрузки или кэш Nx.

Сначала перенести проекты с сохранением поведения. Смену владельца сброса формы, разделение CSS сегментов и переходов провести отдельными изменениями. Проверять каждый шаг по графу, линтеру, релевантным сценариям Storybook и составу архивов по [ADR 0425](../decisions/0425-field-runtime-split.md).
