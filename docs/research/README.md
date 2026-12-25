# Архив исследований Quarelle

Здесь собраны сравнения, замеры и планы на момент исследования. Для действующих границ откройте [архитектуру](../architecture/README.md), для состава проверок — [методику покрытия](../testing/coverage.md), для незавершённых задач — [roadmap](../roadmap.md). Старые названия, номера строк и результаты относятся к условиям эксперимента.

Перед повторением проверьте дату, версии, набор данных и способ измерения. Историю файла смотрите через `git log --follow -- docs/research/<файл>`. Если ревизия эксперимента неизвестна, дату добавления отчёта нельзя считать датой замера. Пути к удалённым исходникам сохранены как текст. [Скрипты и исходные данные](../../tools/research/README.md) хранятся отдельно.

[Данные и выбор](#данные-и-выбор) · [Исторические сравнения](#исторические-сравнения) · [Модули и границы](#модули-и-границы) · [Плагины и интеграции](#плагины-и-интеграции) · [Планы миграций](#планы-миграций) · [Поставка и измерения](#поставка-и-измерения) · [Ревью API](#ревью-api) · [Сравнение контролов](#сравнение-контролов) · [Стандарты и ревью UI Kit](#стандарты-и-ревью-ui-kit) · [Телефонные данные](#телефонные-данные) · [Функциональное покрытие](#функциональное-покрытие) · [CI, E2E и отчётность](#ci-e2e-и-отчётность) · [Grid UI и адаптеры](#grid-ui-и-адаптеры)

## Данные и выбор

- [Коллекции в одной ячейке](cell-collections.md)
- [Справочники в колонках DataGrid](column-lookup.md)
- [Типы данных, редакторы и представления ячеек](column-types-and-cells.md)
- [Деньги, проценты и единицы измерения в DataGrid](grid-numeric-formats.md)
- [Выбор значений в UI Kit](ui-selection-architecture.md)
- [Выбор из списка в UI Kit](ui-selection.md)

## Исторические сравнения

- [RnD: миграция Tessera на TanStack Table v9](tanstack-table-v9-migration.md)
- [Замер: Tessera против AG Grid Community на 100 000 строк](tessera-vs-ag-grid-2026-11-09.md)

## Модули и границы

- [Аудит архитектуры: расширения TanStack и свои обвесы](architecture-audit-2026-10-31.md)
- [Циклические зависимости ядра после ADR 0430](core-cycles.md)
- [Слои и направления импортов Tessera](import-directions.md)
- [Итоговое ревью архитектуры libs](libs-architecture-review.md)
- [Физическая структура библиотек Nx](libs-layout.md)
- [Распределение ui-bindings](libs-ui-bindings.md)
- [Границы Field, Calendar и Popup](libs-ui-families.md)
- [Внутренняя структура libs/ui и libs/grid](libs-ui-grid.md)
- [Каталог логических модулей Tessera](module-catalog.md)
- [Когда модулю нужна область ответственности](module-or-scope.md)
- [Достаточно ли пяти пакетов Tessera](module-ownership.md)
- [Логические модули Nx и сборка пяти пакетов Tessera](nx-module-map.md)
- [Проверка семи областей импорта](scope-review.md)
- [Циклы исходников и первые границы Nx](source-projects.md)
- [Технические модули и граница React](technical-modules.md)
- [Слои внутри UI](ui-layers.md)
- [Границы компонентов внутри view](ui-view-boundaries.md)
- [Числа, текстовые совпадения и выбор в контролах](value-boundaries.md)
- [Две границы поставки UI](view-consumers.md)

## Плагины и интеграции

- [Готовая таблица без обязательного UI Kit](grid-default-ui-and-presets.md)
- [Общие зависимости плагинов DataGrid](plugin-dependencies.md)
- [Независимые плагины и пресеты Tessera](plugin-presets.md)
- [Проверка общих зависимостей на serverAction](server-action-dependencies.md)

## Планы миграций

- [План завершения миграции в libs](libs-migration-plan.md)
- [Переименование Tessera в Quarelle](quarelle-rename-plan.md)
- [План работ: миграция на TanStack Table v9](tanstack-table-v9-migration-plan.md)

## Поставка и измерения

- [Поставка Base UI при разделении Tessera](base-ui-delivery.md)
- [Base UI в полном графе core, ui-primitives и ui](base-ui-full-graph.md)
- [Дублирование clsx и Lucide после ADR 0422](clsx-lucide.md)
- [Нужна ли Tessera отдельная сборка CommonJS](commonjs-package-support.md)
- [Проверка CSS при серверном рендеринге](consumer-css-ssr.md)
- [CSS после перехода с монолита](consumer-css.md)
- [Что UI Kit добавляет в DataGrid](data-grid-ui-bundle.md)
- [Архитектурные границы ядра DataGrid](datagrid-core-boundaries.md)
- [Карта импортов базовой таблицы](datagrid-core-imports.md)
- [Что подключается к DataGrid без плагинов](datagrid-core-inventory.md)
- [Справка, настройки вида и перетаскивание в поставке DataGrid](grid-auxiliary-features.md)
- [Названия внутренних пакетов Tessera](internal-package-names.md)
- [Независимые модули и границы установки](module-delivery.md)
- [Монорепозиторий и поставка Tessera](monorepo.md)
- [Целевые границы npm-пакетов Tessera](npm-boundaries.md)
- [Автоматическая сборка пакетов из модулей Nx и реестр shadcn](nx-package-assembly.md)
- [Как библиотеки разделяют пакеты и точки входа](package-architecture.md)
- [Ответственность за зависимости пяти пакетов](package-ownership.md)
- [Сокращение числа пакетов, версии и стоимость двух путей импорта](package-reduction.md)
- [Потребление UI и общих модулей плагинами](plugin-consumption.md)
- [Нужно ли устанавливать плагины по отдельности](plugin-delivery.md)
- [Реестр Tessera через официальный CLI shadcn](shadcn-registry.md)
- [Три публичных входа Tessera и стоимость установки](three-public-packages.md)
- [Автоматическое подключение CSS по используемым компонентам](ui-css-tree-shaking.md)
- [По какому принципу делить UI Kit](ui-kit-package-strategy.md)
- [Границы поставки UI Kit](ui-package-boundaries.md)
- [Минимальный состав ui-primitives](ui-primitives-scope.md)
- [Общая тема и токены компонентов](ui-theme-splitting.md)
- [Почему три контрола почти равны всему UI Kit](ui-tree-shaking.md)
- [Стоимость отдельного пакета на каждый виджет](widget-package-cost.md)
- [Один виджет — один пакет](widget-packages.md)
- [Отдельные виджеты и плагины с общей сборкой модулей](widget-shared-cost.md)
- [Дублирование кода и контекстов в пакетах Tessera](workspace-graph-duplicates.md)

## Ревью API

- [Вспомогательные типы адаптеров](adapter-helper-types.md)
- [Типы подмены CellIssue](cell-issue-api.md)
- [Публичные типы @tessera-grid/core](core-public-types.md)
- [Виртуализация в публичных типах core](core-virtual-item.md)
- [Публичная граница раскрытия строки](expand-button-api.md)
- [Иконки плагинов в ядре после ADR 0457](grid-plugin-icons.md)
- [Что сохранить из старого входа /ui](legacy-ui-exports.md)
- [Владельцы подписей грида](localization-key-ownership.md)
- [Загрузка справочника в редакторе и фильтре](lookup-loaders.md)
- [Типы подмены Question и StatusIcon](question-status-icon-api.md)
- [Ручка изменения ширины колонки](resize-handler-api.md)
- [Команда панели инструментов](toolbar-button-api.md)
- [Границы навигации между виджетами](widget-navigation-api.md)

## Сравнение контролов

- [Button, IconButton и SelectTrigger в сравнении с Base UI](buttons-base-ui.md)
- [Calendar, React DayPicker, Base UI и React Aria](calendar-base-ui.md)
- [CheckboxGroup и общая модель выбора](checkbox-group-base-ui.md)
- [Checkbox и Switch в сравнении с Base UI](checkbox-switch-base-ui.md)
- [Combobox Tessera и Base UI 1.8.0](combobox-base-ui.md)
- [DateRangeField и DateTimeRangeField — аудит архитектуры](date-range-fields-base-ui.md)
- [TimeField, DateField и DateTimeField — аудит архитектуры](date-time-fields-base-ui.md)
- [Form, Field и FieldError в Tessera и Base UI](form-field-base-ui.md)
- [Menu и Menu.Section в сравнении с Base UI](menu-base-ui.md)
- [NumberField и DecimalField в сравнении с Base UI](numeric-fields-base-ui.md)
- [Popover и PopupSurface в сравнении с Base UI](popover-base-ui.md)
- [Radio, RadioGroup и Segments в сравнении с Base UI](radio-segments-base-ui.md)
- [Select и ListBox в сравнении с Base UI 1.8.0](select-listbox-base-ui.md)
- [Tag и TagGroup в сравнении с Base UI и React Aria](tag-group-base-ui.md)
- [TextAreaPopover, Base UI и React Aria](text-area-popover-base-ui.md)
- [TextField, TextArea и PhoneField в сравнении с Base UI](text-fields-base-ui.md)
- [Tooltip и Base UI](tooltip-base-ui.md)
- [UI Kit и Base UI. Инвентаризация и пересечения](ui-kit-base-ui-inventory.md)
- [Навигация, сообщения и индикаторы UI Kit](ui-kit-navigation-feedback-base-ui.md)

## Стандарты и ревью UI Kit

- [Отклик кнопок, счётчики и уведомления о задачах](ui-feedback-and-undo.md)
- [Архитектура полей Tessera](ui-field-architecture.md)
- [Переполнение значений полей и перенос строк](ui-field-overflow.md)
- [Размер и положение поповеров полей](ui-field-popovers.md)
- [Поля ввода и региональные настройки Tessera](ui-fields-regions.md)
- [Постоянное форматирование числовых полей](ui-input-masks.md)
- [UI Kit. Сверка правил проектирования с реализацией](ui-kit-conformance.md)
- [Повторное ревью архитектуры UI Kit](ui-kit-decisions-review.md)
- [Изоляция зависимостей UI Kit](ui-kit-dependency-isolation.md)
- [Геометрия UI-кита · аудит 13 декабря 2026](ui-kit-geometry.md)
- [Аудит движения и асинхронных состояний UI Kit](ui-kit-motion-and-async.md)
- [Геометрия UI Kit. Размеры, плотность и интервалы](ui-kit-spacing.md)
- [Карта стандартов UI Kit Tessera](ui-kit-standards.md)
- [Независимость стилей UI Kit от DataGrid](ui-kit-style-independence.md)
- [Поповеры UI-кита и грида](ui-popover-audit.md)

## Телефонные данные

- [Единый формат флагов PhoneField](phone-flags-uniform.md)
- [Сколько весят флаги PhoneField](phone-flags.md)
- [Отдельная поставка PhoneField и флагов](phone-package-cost.md)

## Функциональное покрытие

- [Статическая инвентаризация функционального покрытия Quarelle](functional-audit.md)
- [Карта публичных входов Quarelle](functional-coverage-exports.md)
- [Функциональное покрытие Quarelle](functional-coverage-inventory.md)
- [Взаимодействия плагинов](functional-interactions.md)
- [Карта поведения Core, Plugins и UI Kit](functional-map.md)
- [Совместное подключение плагинов в тестовых фикстурах](functional-pairs.md)
- [Полнота функциональных сценариев](functional-scenario-review.md)
- [Качество функциональных проверок Quarelle](functional-test-quality.md)
- [Аудит записей ADR перед переносом в handbook](adr-audit.md)
- [Промежуточные измерения приёмки покрытия](coverage-baseline.md)

## CI, E2E и отчётность

- [Что проверяют браузерные тесты, Storybook и guide-fresh](browser-play-guide-e2e-audit.md)
- [Приложение потребителя и Playwright Test](playwright-app-plan.md)
- [Отчётность по качеству Quarelle](quality-reporting-plan.md)
- [CI и Docker перед первой приёмкой Quarelle](quarelle-ci-docker-review.md)
- [Общий граф проверок Quarelle](quarelle-ci-nx-plan.md)
- [Аудит тестирования Quarelle](testing-architecture-audit.md)
- [Архитектура проверок Quarelle](testing-target-architecture.md)

## Grid UI и адаптеры

- [Темы таблицы и порталов в примере Design systems](appearance-token-audit.md)
- [Подмена редактора справочника в DataGrid](grid-combobox-role.md)
- [Подмена списков и календарей в DataGrid](grid-complex-field-roles.md)
- [На каком уровне заменять интерфейс DataGrid](grid-components-architecture.md)
- [Независимая подмена календаря и времени в DataGrid](grid-date-roles.md)
- [Подмена однострочного ввода в DataGrid](grid-input-roles.md)
- [Подмена короткого списка в DataGrid](grid-select-role.md)
- [Где гриду нужен скелетон](grid-skeleton-usage.md)
- [Размещение подсказок в плотных рядах грида](grid-tooltip-placement.md)
- [Grid UI после удаления монолита](grid-ui-ownership.md)
- [Поиск и редактирование текста](search-field-ownership.md)
- [Независимость UI Kit от DataGrid](ui-kit-grid-independence.md)
- [Независимость UI Kit от DataGrid.components](ui-kit-role-independence.md)
