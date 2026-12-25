# Качество функциональных проверок Quarelle

После E09 и E10 статическое ревью выявило 35 замечаний в 27 группах. В тесты и каталог внесены исправления по всем замечаниям. Проверка исполнения ещё предстоит. В [каталоге](../testing/coverage.md) 78 групп, 560 сценариев и 567 привязок. До исправлений было 547 сценариев и 552 привязки.

Добавлены 13 сценариев на основе ранее не учтённых тестов и уточнённых связей. Ещё две привязки появились при разделении вариантов PS6 и проверке обратной записи управляемой сортировки. Статус reviewed остаётся открытым. Результаты CI и проценты покрытия кода из инвентаризации вывести нельзя.

## Критерий ревью

Сопоставлялись входы, действие, наблюдаемый эффект и утверждение. Для пользовательских действий применены [принципы Testing Library](https://testing-library.com/docs/guiding-principles/) и [правила проекта](../decisions/0043-honest-test-coverage.md). Для модели проверяются ключи, порядок и число записей. Ниже перечислены изменения по замечаниям. Это статический разбор исходников без запуска тестов и мутационных экспериментов.

## P1. Шесть проверок поведения

| Проверка                        | Какую поломку должна обнаружить                                                                                                                                                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EF5 и отдельная проверка записи | Обработчик сортировки пропущен, вызван дважды или получил неверное значение. Внешнее состояние должно измениться только после принятия владельцем.                                                                                |
| AC5                             | Повторный клик отправил второй запрос при прежнем состоянии флажка или переключателя. После ответа оба контрола должны снова принимать изменения.                                                                                 |
| X6                              | После группировки и её снятия потерялся ключ выбранной строки, группы остались или повторное переключение не сработало.                                                                                                           |
| QCH3, QCH4, QCH5                | QCH3 отвечает за форматирование. QCH4 проверяет копирование со сменой календарного дня и повторяющийся час. QCH5 проверяет вставку HTML между часовыми поясами, включая запись с явным смещением и без него.                      |
| SF1, SF6                        | Панель может показывать нужные варианты, пока сами условия не применяются. SF6 сравнивает ID результатов выбора и очистки для обоих видов справочника.                                                                            |
| XZ2                             | Резервный генератор может вернуть правильную книгу при сбое Worker. Проверяются идентичность Blob из сообщения и результата сериализации, затем равенство байтов. E10 отдельно проверяет скачанный файл из установленных пакетов. |

## P2. 28 уточнений

| Область               | Проверки и изменения                                                                                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Заглушки              | ES3 разрешает конфликт ошибки загрузки, отсутствия колонок и данных на встроенных записях.                                                                                                                                                                    |
| Виртуализация         | V1 проверяет непрерывность и предел размера окна, запас и переход в середину. NV1 сопоставляет ключи шапки и ячеек до и после прокрутки. V4 сохраняет ключ закреплённой колонки и измеряет левый край.                                                        |
| Описание контракта    | RP2 проверяет стабильность при том же ответе, RP3 отдельно проверяет смену ответа. EV11 измеряет рендеры подписчика. DP13 проверяет независимые срезы. AL9 различает строку и отфильтрованный набор.                                                          |
| Панели и объявления   | SB10 проверяет видимость подписи после расширения. SR1 связывает речь с именем, ролью и позицией фокуса. SR2 сверяет объявление с заголовком и направлением после двух нажатий.                                                                               |
| Движение и гидратация | RM14 и RM15 требуют появления и исчезновения детей без движения. WS4 проверяет сохранение серверного контейнера и появление в нём первой строки данных.                                                                                                       |
| Выбор и действия      | NS1 проверяет независимость серверных соседей, NS9 — клиентские узлы. PS5 измеряет прямоугольник текста. ER1 сверяет доступное описание ошибки.                                                                                                               |
| Буфер и меню          | CRS19 проверяет две отдельные HTML-таблицы в правильном порядке. X2 после закрытия второго меню проверяет возврат фокуса.                                                                                                                                     |
| Геометрия и перенос   | CP21 сравнивает правый край заголовка и ячейки с границей прокрутки. CR2 считает ручки по каждой колонке с разными разрешениями. Ручные кнопки прокрутки начинают с двух ненулевых координат. D35 проверяет выход за начальное окно и соседство после броска. |
| UI Kit                | IXS1 проверяет обе оси. SG10 проверяет фокус и единственную остановку Tab после возврата. SELX2 сверяет ключи и данные обработчика. CALP1 проверяет обе границы периода, середину и внешние дни. NVIT3 проверяет наведение на короткий и обрезанный текст.    |

## Отчётность и пересечения

В `plugins.row-actions.keyboard` два точных названия PS6. [Проверка отчёта](../../tests/integration/functionalCoverage.test.ts) требует оба режима. Отсутствие одного даёт `incomplete`, ошибка любого даёт `failed`, успех обоих даёт `passed`. Аналогичное правило применяется к трём ширинам ARF1. Ещё три режима сводки, два варианта OLH2 и два типа числового поля учитываются по полным названиям.

Общие шаги вынесены для RM14 и RM15, циклов сортировки CS9 и CS10, чтения подписи SB7 и SB10, подготовки буфера GMC5, GMU4 и соседних тестов записи. Различающиеся ожидаемые результаты сохранены. SS4 и SP6 защищают черновик при сортировке и при смене блока серверного кэша. E08 проверяет отправленный ключ, а staleLookup в редакторе различает поздний успех и отказ. XL9 проверяет запуск экспорта через панель, XZ2 и E10 защищают разные этапы формирования файла.

## Тринадцать ранее не учтённых проверок

| Группа                | Проверки                                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| Выбор и раскрытие     | NS9 — вложенный выбор, RE24 — отказ первой загрузки ветки                                                   |
| Справочники и колонки | SF6 — применение фильтра, CV11 — восстановление исходной видимости                                          |
| Сервер                | SD39 — возвращение к блоку после отказа                                                                     |
| Экспорт               | XZ3 — отмена Worker, XZ4 — резервная генерация при блокировке запуска                                       |
| Буфер                 | QCH5 — перенос данных между зонами, QCH6 — вставка из меню                                                  |
| UI Kit                | TGM3 — откат удаления тега, ASL1 — первая загрузка и повтор, CALP9 — неверные даты, MSEC9 — потеря триггера |

## Индекс проверенных привязок

Ключ группы и ключ строки образуют путь в каталоге. Ссылки ведут к объявлениям тестов на момент ревью. Текущий состав отчёта определяется JSON-каталогом.

### Core

#### core.assembly

- `dependencies` [EF2](../../tests/integration/effectiveSlices.dom.test.tsx#L121)
- `order` [MP4](../../tests/integration/pluginModels.dom.test.tsx#L170)
- `slices` [EF1](../../tests/integration/effectiveSlices.dom.test.tsx#L93)
- `controlled` [EF5](../../tests/integration/effectiveSlices.dom.test.tsx#L228), [запись](../../tests/integration/effectiveSlices.dom.test.tsx#L213)
- `interrupted` [EF6](../../tests/integration/effectiveSlices.dom.test.tsx#L268)
- `queued` [MP17](../../tests/integration/pluginModels.dom.test.tsx#L335)

#### core.rows

- `changed-id` [NI4](../../tests/integration/newRowId.dom.test.tsx#L261)
- `create-id` [NI1](../../tests/integration/newRowId.dom.test.tsx#L178)
- `transaction` [IU11](../../tests/integration/clientTransactions.dom.test.tsx#L101)
- `materialize` [NI2](../../tests/integration/newRowId.dom.test.tsx#L219)
- `server-draft` [NI3](../../tests/integration/newRowId.dom.test.tsx#L239)
- `diagnostics` [IU15](../../tests/integration/clientTransactions.dom.test.tsx#L164)

#### core.columns

- `minimums` [FX4](../../apps/storybook-grid/stories/__tests__/visual/flex-columns.test.tsx#L199)
- `groups` [HG1](../../tests/integration/headerGroups.test.ts#L83)
- `flex` [FX2](../../apps/storybook-grid/stories/__tests__/visual/flex-columns.test.tsx#L99)
- `service` [SX1](../../tests/integration/serviceColumns.test.ts#L73)
- `rebuild` [HG2](../../tests/integration/headerGroups.test.ts#L96)
- `resize` [FX3](../../apps/storybook-grid/stories/__tests__/visual/flex-columns.test.tsx#L156)
- `sides` [SX4](../../tests/integration/serviceColumns.test.ts#L135)

#### core.layout

- `priority` [ES3](../../tests/integration/stubs.test.ts#L80)
- `height` [RH1](../../apps/storybook-grid/stories/__tests__/visual/row-height.test.tsx#L47)
- `reveal` [SV1](../../apps/storybook-grid/stories/__tests__/visual/scroll-to-row.test.tsx#L128)
- `empty` [ES1](../../tests/integration/stubs.test.ts#L46)
- `header` [RH2](../../apps/storybook-grid/stories/__tests__/visual/row-height.test.tsx#L80)
- `pinned` [FT1](../../apps/storybook-grid/stories/__tests__/visual/footer-position.test.tsx#L265)
- `auto` [SV2](../../apps/storybook-grid/stories/__tests__/visual/scroll-to-row.test.tsx#L138)
- `states` [ES2](../../tests/integration/stubs.test.ts#L63)

#### core.virtualization

- `sticky-title` [NV4](../../apps/storybook-grid/stories/__tests__/visual/head-window.test.tsx#L172)
- `rows` [V1](../../apps/storybook-grid/stories/__tests__/visual/virtualization.test.tsx#L62)
- `columns` [V2](../../apps/storybook-grid/stories/__tests__/visual/virtualization.test.tsx#L99)
- `nested` [V3](../../apps/storybook-grid/stories/__tests__/visual/virtualization.test.tsx#L109)
- `fast` [FS6](../../apps/storybook-grid/stories/__tests__/visual/fast-scroll.test.tsx#L52)
- `wide-nested` [NV1](../../apps/storybook-grid/stories/__tests__/visual/head-window.test.tsx#L116)
- `groups` [NV2](../../apps/storybook-grid/stories/__tests__/visual/head-window.test.tsx#L142)
- `spans` [NV3](../../apps/storybook-grid/stories/__tests__/visual/head-window.test.tsx#L158)
- `pinned` [V4](../../apps/storybook-grid/stories/__tests__/visual/virtualization.test.tsx#L124)

#### core.loading

- `tree-plan` [SL22](../../libs/grid/engine/test/skeletonOptions.test.ts#L45)
- `auto` [SL13](../../libs/grid/engine/test/skeletonOptions.test.ts#L11)
- `alignment` [SL1](../../apps/storybook-grid/stories/__tests__/visual/skeleton.test.tsx#L194)
- `error` [LE1](../../apps/storybook-grid/stories/__tests__/visual/load-error.test.tsx#L201)
- `pinned` [SL3](../../apps/storybook-grid/stories/__tests__/visual/skeleton.test.tsx#L247)
- `labels` [SL4](../../apps/storybook-grid/stories/__tests__/visual/skeleton.test.tsx#L274)
- `refresh-error` [LE2](../../apps/storybook-grid/stories/__tests__/visual/load-error.test.tsx#L249)

#### core.reactivity

- `slot-refresh` [RP6](../../apps/storybook-grid/stories/__tests__/visual/predicate-results.test.tsx#L320)
- `slice` [ST1](../../tests/integration/reactivity.dom.test.tsx#L81)
- `predicate` [RP2](../../apps/storybook-grid/stories/__tests__/visual/predicate-results.test.tsx#L245)
- `equal` [EV11](../../apps/storybook-grid/stories/__tests__/visual/external-store-selector.test.tsx#L6)
- `editability` [RP3](../../apps/storybook-grid/stories/__tests__/visual/predicate-results.test.tsx#L263)
- `draggable` [RP4](../../apps/storybook-grid/stories/__tests__/visual/predicate-results.test.tsx#L282)
- `replacement` [тест](../../tests/integration/reactivity.dom.test.tsx#L107)
- `shallow` [тест](../../tests/integration/reactivity.dom.test.tsx#L157)

#### core.extensions

- `lifetime` [RX4](../../tests/integration/pluginLifetime.dom.test.tsx#L75)
- `hooks` [DP9](../../libs/grid/engine/test/definePlugin.dom.test.tsx#L31)
- `collision` [DP13](../../tests/integration/pluginIdCollision.test.ts#L49)
- `model` [MP3](../../apps/storybook-grid/stories/__tests__/visual/plugin-models.test.tsx#L347)
- `slots` [DP15](../../tests/integration/definePlugin.test.ts#L26)
- `keyboard` [BC7](../../apps/storybook-grid/stories/__tests__/visual/plugin-body.test.tsx#L123)
- `headless` [MP13](../../apps/storybook-grid/stories/__tests__/visual/plugin-models.test.tsx#L77)

#### core.actions

- `repeat` [AC5](../../apps/storybook-grid/stories/__tests__/visual/cell-action-status.test.tsx#L231)
- `pending` [AC1](../../tests/integration/cellActions.dom.test.tsx#L289)
- `cancel` [CA2](../../apps/storybook-grid/stories/__tests__/visual/cancel.test.tsx#L277)
- `latest` [тест](../../tests/integration/cellActions.dom.test.tsx#L97)
- `batch` [тест](../../tests/integration/cellActions.dom.test.tsx#L128)
- `abort` [тест](../../tests/integration/cellActions.dom.test.tsx#L182)
- `retry` [тест](../../tests/integration/cellActions.dom.test.tsx#L231)
- `unmount` [тест](../../tests/integration/cellActions.dom.test.tsx#L264)
- `failure` [AC3](../../tests/integration/cellActions.dom.test.tsx#L337)
- `subscribe` [AC4](../../tests/integration/cellActions.dom.test.tsx#L390)
- `silent` [CA4](../../apps/storybook-grid/stories/__tests__/visual/cancel.test.tsx#L358)
- `menu` [CA3](../../apps/storybook-grid/stories/__tests__/visual/cancel.test.tsx#L314)

#### core.diagnostics

- `expand` [AL10](../../apps/storybook-grid/stories/__tests__/visual/debug-actions.test.tsx#L412)
- `lazy` [AL3](../../tests/integration/debugActions.test.ts#L29)
- `slots` [AL4](../../apps/storybook-grid/stories/__tests__/visual/debug-actions.test.tsx#L248)
- `outcome` [AL7](../../tests/integration/debugActions.test.ts#L59)
- `keyboard` [AL5](../../apps/storybook-grid/stories/__tests__/visual/debug-actions.test.tsx#L353)
- `selection` [AL9](../../apps/storybook-grid/stories/__tests__/visual/debug-actions.test.tsx#L384)

#### core.locale

- `json` [LC9](../../apps/storybook-grid/stories/__tests__/visual/localization.test.tsx#L248)
- `substitution` [LC2](../../tests/integration/localization.test.ts#L112)
- `plural` [LC3](../../tests/integration/localization.test.ts#L128)
- `live` [LC10](../../apps/storybook-grid/stories/__tests__/visual/localization.test.tsx#L214)
- `literal` [LC1](../../tests/integration/localization.test.ts#L93)
- `format` [LC4](../../tests/integration/localization.test.ts#L173)
- `defaults` [LC7](../../tests/integration/localization.test.ts#L270)

#### core.keyboard

- `bindings` [KX14](../../apps/storybook-grid/stories/__tests__/visual/keyboard-shortcuts.test.tsx#L106)
- `entry` [KN32](../../apps/storybook-grid/stories/__tests__/visual/keyboard-entry.test.tsx#L52)
- `unavailable` [WNAV2](../../libs/grid/engine/test/widgetNavigation.test.ts#L17)
- `help` [E03](../../apps/grid-e2e/e2e/consumer.spec.ts#L64)
- `late` [WNAV3](../../libs/grid/engine/test/widgetNavigation.test.ts#L51)
- `disabled` [KX22](../../apps/storybook-grid/stories/__tests__/visual/keyboard-shortcuts.test.tsx#L69)
- `shortcut` [KX17](../../apps/storybook-grid/stories/__tests__/visual/keyboard-shortcuts.test.tsx#L171)

#### core.panels

- `restore-auto` [тест](../../apps/storybook-grid/stories/__tests__/visual/panel-controls.test.tsx#L127)
- `live-sections` [тест](../../apps/storybook-grid/stories/__tests__/visual/feature-controllers.test.tsx#L24)
- `settings` [VW1](../../apps/storybook-grid/unit/viewSettings.test.ts#L54)
- `narrow` [SB7](../../apps/storybook-grid/stories/__tests__/visual/status-bar-narrow.test.tsx#L147)
- `retry` [VW17](../../apps/storybook-grid/stories/__tests__/visual/view-settings-panel.test.tsx#L91)
- `custom-actions` [тест](../../apps/storybook-grid/stories/__tests__/visual/edit-history.test.tsx#L211)
- `wrap` [SB8](../../apps/storybook-grid/stories/__tests__/visual/status-bar-narrow.test.tsx#L158)
- `expand` [SB10](../../apps/storybook-grid/stories/__tests__/visual/status-bar-narrow.test.tsx#L203)
- `search` [VW10](../../apps/storybook-grid/unit/viewSettings.dom.test.tsx#L138)
- `order` [тест](../../apps/storybook-grid/stories/__tests__/visual/toolbar-composition.test.tsx#L67)

#### core.adapters

- `isolated` [DCMP6](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx#L133)
- `fallback` [DCMP1](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx#L86)
- `delegation` [UIKB16](../../apps/storybook-grid/stories/__tests__/visual/role-delegation.test.tsx#L47)
- `icons` [IC4](../../apps/storybook-grid/stories/__tests__/visual/grid-icon-overrides.test.tsx#L56)
- `filter` [E02](../../apps/grid-e2e/e2e/consumer.spec.ts#L37)
- `header` [DCMP3](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx#L97)
- `identity` [DCMP5](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx#L115)
- `recursion` [UIKB9](../../apps/storybook-grid/stories/__tests__/visual/role-delegation.test.tsx#L155)

#### core.feedback

- `edit-error` [SR4](../../apps/storybook-grid/stories/__tests__/visual/screen-reader.test.tsx#L137)
- `announce` [SR1](../../apps/storybook-grid/stories/__tests__/visual/screen-reader.test.tsx#L63)
- `repeat` [LZ20](../../apps/storybook-grid/stories/__tests__/visual/live-region-repeat.test.tsx#L27)
- `reduced` [RM14](../../apps/storybook-grid/stories/__tests__/visual/row-motion.test.tsx#L994)
- `disabled` [RM15](../../apps/storybook-grid/stories/__tests__/visual/row-motion.test.tsx#L1004)
- `sort` [SR2](../../apps/storybook-grid/stories/__tests__/visual/screen-reader.test.tsx#L94)
- `select` [SR3](../../apps/storybook-grid/stories/__tests__/visual/screen-reader.test.tsx#L119)
- `expand` [RM1](../../apps/storybook-grid/stories/__tests__/visual/row-motion.test.tsx#L326)
- `rollback` [CN3](../../apps/storybook-grid/stories/__tests__/visual/column-motion.test.tsx#L322)

#### core.delivery

- `ssr` [EV4](../../apps/storybook-grid/unit/ssr.test.tsx#L16)
- `hydrate` [WS4](../../apps/storybook-grid/stories/__tests__/visual/environment.test.tsx#L150)
- `interact` [EV5](../../apps/storybook-grid/stories/__tests__/visual/environment.test.tsx#L177)
- `installed` [E01](../../apps/grid-e2e/e2e/consumer.spec.ts#L10)
- `lazy` [PB6](../../apps/storybook-grid/stories/__tests__/visual/toolbar-chunk.test.tsx#L38)
- `adjacent` [тест](../../apps/storybook-grid/stories/__tests__/visual/environment.test.tsx#L101)
- `locale` [UIL4](../../apps/storybook-grid/unit/ssr.test.tsx#L16)
- `import` [EV6](../../apps/storybook-grid/unit/ssr.test.tsx#L16)
- `skeleton` [SL28](../../apps/storybook-grid/unit/ssr.test.tsx#L16)

### Plugins

#### plugins.row-selection

- `all` [SE4](../../apps/storybook-grid/stories/__tests__/visual/select-all-scope.test.tsx#L150)
- `filtered` [SE2](../../apps/storybook-grid/stories/__tests__/visual/select-all-scope.test.tsx#L91)
- `deferred` [PA4](../../apps/storybook-grid/stories/__tests__/visual/server-page-selection.test.tsx#L106)
- `retry` [PA5](../../apps/storybook-grid/stories/__tests__/visual/server-page-selection.test.tsx#L190)
- `drag` [X1](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L90)
- `page` [X7](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L579)
- `self` [NS1](../../tests/integration/nestedRowSelection.dom.test.tsx#L207)
- `child` [NS9](../../tests/integration/nestedRowSelection.dom.test.tsx#L413)
- `current-page` [SE3](../../apps/storybook-grid/stories/__tests__/visual/select-all-scope.test.tsx#L130)
- `header` [PA6](../../apps/storybook-grid/stories/__tests__/visual/server-page-selection.test.tsx#L219)

#### plugins.expansion

- `leaf` [RE23](../../apps/storybook-grid/stories/__tests__/visual/row-expanding-lazy.test.tsx#L150)
- `initial-failure` [RE24](../../apps/storybook-grid/stories/__tests__/visual/row-expanding-lazy.test.tsx#L166)
- `lazy` [RE17](../../apps/storybook-grid/stories/__tests__/visual/row-expanding-lazy.test.tsx#L98)
- `expand-all` [EA3](../../apps/storybook-grid/stories/__tests__/visual/expand-all.test.tsx#L42)
- `request` [RE18](../../apps/storybook-grid/stories/__tests__/visual/row-expanding-lazy.test.tsx#L107)
- `sync` [RE19](../../tests/integration/lazyChildren.dom.test.tsx#L120)
- `cache` [RE20](../../apps/storybook-grid/stories/__tests__/visual/row-expanding-lazy.test.tsx#L130)

#### plugins.tree-lines

- `drop-preview` [TL13](../../apps/storybook-grid/stories/__tests__/visual/server-tree-lines.test.tsx#L348)
- `projection` [PV6](../../libs/plugins/features/tree-lines/test/treeLinesProjection.test.ts#L45)
- `server` [X13](../../apps/storybook-grid/stories/__tests__/visual/server-tree-lines.test.tsx#L176)
- `zoom` [TL7](../../apps/storybook-grid/stories/__tests__/visual/tree-lines-zoom.test.tsx#L30)
- `placeholders` [TL10](../../apps/storybook-grid/stories/__tests__/visual/server-tree-lines.test.tsx#L224)
- `unknown` [TL11](../../apps/storybook-grid/stories/__tests__/visual/server-tree-lines.test.tsx#L253)

#### plugins.grouping

- `tri-state` [CG3](../../apps/storybook-grid/stories/__tests__/visual/group-selection.test.tsx#L127)
- `select` [CG1](../../apps/storybook-grid/stories/__tests__/visual/group-selection.test.tsx#L96)
- `count` [GC1](../../apps/storybook-grid/stories/__tests__/visual/group-row-count.test.tsx#L71)
- `ungroup` [X6](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L484)
- `descendants` [CG2](../../apps/storybook-grid/stories/__tests__/visual/group-selection.test.tsx#L107)
- `hidden` [GC4](../../apps/storybook-grid/stories/__tests__/visual/group-row-count.test.tsx#L95)
- `loading` [GS3](../../apps/storybook-grid/stories/__tests__/visual/server-grouping.test.tsx#L293)

#### plugins.row-pinning

- `reservation` [RPN43](../../tests/integration/rowPinningActions.test.ts#L243)
- `limit` [RPN38](../../tests/integration/rowPinningActions.test.ts#L91)
- `reorder` [E04](../../apps/grid-e2e/e2e/consumer.spec.ts#L80)
- `release` [RPN39](../../tests/integration/rowPinningActions.test.ts#L157)
- `cancel` [RPN40](../../tests/integration/rowPinningActions.test.ts#L209)

#### plugins.text-wrap

- `line-limit` [AH6](../../apps/storybook-grid/stories/__tests__/visual/text-wrap.test.tsx#L362)
- `words` [AH1](../../apps/storybook-grid/stories/__tests__/visual/text-wrap.test.tsx#L284)
- `reset` [AH14](../../tests/integration/textWrapMeasure.dom.test.ts#L43)
- `tooltip` [AH2](../../apps/storybook-grid/stories/__tests__/visual/text-wrap.test.tsx#L303)
- `height` [AH3](../../apps/storybook-grid/stories/__tests__/visual/text-wrap.test.tsx#L326)
- `absent` [AH4](../../apps/storybook-grid/stories/__tests__/visual/text-wrap.test.tsx#L348)

#### plugins.row-actions

- `rejected-target` [TG5](../../apps/storybook-grid/stories/__tests__/visual/menu-target.test.tsx#L424)
- `nested` [RA1](../../apps/storybook-grid/stories/__tests__/visual/row-actions.test.tsx#L19)
- `mount` [PS4](../../apps/storybook-grid/stories/__tests__/visual/row-reveal.test.tsx#L79)
- `layout` [PS5](../../apps/storybook-grid/stories/__tests__/visual/row-reveal.test.tsx#L130)
- `keyboard` [PS6 вкл](../../apps/storybook-grid/stories/__tests__/visual/row-reveal.test.tsx#L168), [PS6 выкл](../../apps/storybook-grid/stories/__tests__/visual/row-reveal.test.tsx#L168)
- `collapsed` [RA2](../../apps/storybook-grid/stories/__tests__/visual/row-actions.test.tsx#L55)

#### plugins.editing

- `keep-draft` [SS4](../../apps/storybook-grid/stories/__tests__/visual/action-sessions.test.tsx#L363)
- `commit` [CE4](../../apps/storybook-grid/stories/__tests__/visual/cell-editing.test.tsx#L83)
- `escape` [SS2](../../apps/storybook-grid/stories/__tests__/visual/action-sessions.test.tsx#L147)
- `date` [ED6](../../apps/storybook-grid/stories/__tests__/visual/date-editor.test.tsx#L85)
- `overrides` [DCR1](../../apps/storybook-grid/stories/__tests__/visual/date-roles.test.tsx#L170)
- `stale` [E08](../../apps/grid-e2e/e2e/consumer.spec.ts#L195)
- `page` [X8](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L602)
- `allowed` [CE1](../../apps/storybook-grid/stories/__tests__/visual/cell-editing.test.tsx#L45)
- `revoke` [SS11](../../apps/storybook-grid/stories/__tests__/visual/action-sessions.test.tsx#L221)
- `decimal` [ED4](../../apps/storybook-grid/stories/__tests__/visual/typed-editors.test.tsx#L155)
- `time` [DCR3](../../apps/storybook-grid/stories/__tests__/visual/date-editor.test.tsx#L158)
- `retry` [ED8](../../apps/storybook-grid/stories/__tests__/visual/option-editors.test.tsx#L347)
- `late` [тест](../../apps/storybook-grid/stories/__tests__/visual/option-editors.test.tsx#L465)
- `lookup-ime` [тест](../../apps/storybook-grid/stories/__tests__/visual/grid-combobox.test.tsx#L166)
- `stale-error` [тест](../../apps/storybook-grid/stories/__tests__/visual/option-editors.test.tsx#L468)

#### plugins.writes

- `invalid-text` [WR10](../../apps/storybook-grid/stories/__tests__/visual/paste.test.tsx#L485)
- `parse` [WR2](../../tests/integration/cellWrites.dom.test.tsx#L317)
- `unloaded` [WR29](../../apps/storybook-grid/stories/__tests__/visual/server-paste.test.tsx#L140)
- `fill` [WR27](../../apps/storybook-grid/stories/__tests__/visual/server-paste.test.tsx#L202)
- `limit` [LM3](../../apps/storybook-grid/stories/__tests__/visual/paste.test.tsx#L912)
- `cancel` [WR3](../../tests/integration/cellWrites.dom.test.tsx#L335)
- `focus` [WR1](../../apps/storybook-grid/stories/__tests__/visual/paste.test.tsx#L222)
- `handle` [WR22](../../apps/storybook-grid/stories/__tests__/visual/fill.test.tsx#L207)
- `currency` [GMC5](../../tests/integration/cellWrites.dom.test.tsx#L434)
- `unit` [GMU4](../../tests/integration/cellWrites.dom.test.tsx#L463)

#### plugins.errors

- `combined` [OB8](../../apps/storybook-grid/stories/__tests__/visual/cell-issue.test.tsx#L276)
- `marker` [ER1](../../apps/storybook-grid/stories/__tests__/visual/cell-errors.test.tsx#L97)
- `rejected` [OB7](../../apps/storybook-grid/stories/__tests__/visual/cell-issue.test.tsx#L224)
- `invalid` [ER3](../../apps/storybook-grid/stories/__tests__/visual/cell-errors.test.tsx#L156)
- `label` [ER8](../../tests/integration/cellErrors.dom.test.tsx#L58)
- `independent` [ER10](../../tests/integration/cellErrors.dom.test.tsx#L68)

#### plugins.flash

- `changed-set` [VC22](../../apps/storybook-grid/stories/__tests__/visual/footer-total-flash.test.tsx#L188)
- `disabled` [VC1](../../apps/storybook-grid/stories/__tests__/visual/value-change-flash.test.tsx#L239)
- `total` [VC21](../../apps/storybook-grid/stories/__tests__/visual/footer-total-flash.test.tsx#L111)
- `transaction` [VC2](../../apps/storybook-grid/stories/__tests__/visual/value-change-flash.test.tsx#L258)
- `echo` [VC4](../../apps/storybook-grid/stories/__tests__/visual/value-change-flash.test.tsx#L273)
- `initial` [VC5](../../apps/storybook-grid/stories/__tests__/visual/value-change-flash.test.tsx#L323)

#### plugins.cell-selection

- `extend` [HN2](../../apps/storybook-grid/stories/__tests__/visual/cell-range-handle.test.tsx#L129)
- `default` [CRS21](../../tests/integration/cellSelection.test.ts#L98)
- `predicate` [CRS24](../../tests/integration/cellSelection.test.ts#L136)
- `pinned` [RPN25](../../apps/storybook-grid/stories/__tests__/visual/cell-selection.test.tsx#L101)
- `page` [X10](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L654)
- `restrict` [CRS22](../../tests/integration/cellSelection.test.ts#L108)
- `handle` [HN1](../../apps/storybook-grid/stories/__tests__/visual/cell-range-handle.test.tsx#L102)
- `server` [XC2](../../apps/storybook-grid/stories/__tests__/visual/server-cell-selection.test.tsx#L205)

#### plugins.clipboard

- `percent` [GPC4](../../tests/integration/cellWrites.dom.test.tsx#L492)
- `text` [CRS18](../../tests/integration/cellSelection.test.ts#L37)
- `html` [CRS19](../../tests/integration/cellSelection.test.ts#L61)
- `empty` [CRS20](../../tests/integration/cellSelection.test.ts#L71)
- `null` [CRS17](../../tests/integration/cellSelection.test.ts#L50)
- `quote` [CRS8](../../tests/integration/cellSelection.test.ts#L54)
- `precision` [QCH1](../../apps/storybook-grid/stories/__tests__/visual/paste.test.tsx#L305)
- `menu-paste` [QCH6](../../apps/storybook-grid/stories/__tests__/visual/paste.test.tsx#L585)
- `mismatch` [QCH2](../../tests/integration/cellWrites.dom.test.tsx#L583)
- `local` [QCH5](../../tests/integration/cellWrites.dom.test.tsx#L652)
- `local-format` [QCH3](../../tests/integration/dataTypes.test.ts#L82)
- `repeated` [QCH4](../../apps/storybook-grid/stories/__tests__/visual/paste.test.tsx#L391)

#### plugins.menus

- `inside` [CM9](../../apps/storybook-grid/stories/__tests__/visual/context-menu.test.tsx#L114)
- `context` [CM2](../../apps/storybook-grid/stories/__tests__/visual/context-menu.test.tsx#L89)
- `independent` [X2](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L129)
- `nested` [NM1](../../apps/storybook-grid/stories/__tests__/visual/menu-sections.test.tsx#L339)
- `copy` [CM11](../../apps/storybook-grid/stories/__tests__/visual/context-menu.test.tsx#L96)
- `target` [CM7](../../apps/storybook-grid/stories/__tests__/visual/context-menu.test.tsx#L103)
- `provider` [OAM3](../../apps/storybook-grid/stories/__tests__/visual/action-menu-plugin.test.tsx#L76)
- `failure` [LZ10](../../apps/storybook-grid/stories/__tests__/visual/lazy-context-menu-error.test.tsx#L27)

#### plugins.sorting

- `keep-on-error` [SA10](../../tests/integration/serverActions.dom.test.tsx#L296)
- `lookup` [OS8](../../apps/storybook-grid/stories/__tests__/visual/column-sorting-options.test.tsx#L65)
- `grouped` [OS9](../../apps/storybook-grid/stories/__tests__/visual/column-sorting-options.test.tsx#L86)
- `move` [X5](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L432)
- `cycle` [CS9](../../apps/storybook-grid/stories/__tests__/visual/column-sorting.test.tsx#L326)
- `required` [CS10](../../apps/storybook-grid/stories/__tests__/visual/column-sorting.test.tsx#L330)
- `hint` [CS7](../../apps/storybook-grid/stories/__tests__/visual/column-sorting.test.tsx#L255)

#### plugins.column-pinning

- `mount` [CP16](../../apps/storybook-grid/stories/__tests__/visual/column-pinning-nested.test.tsx#L41)
- `sides` [CP20](../../apps/storybook-grid/stories/__tests__/visual/column-pinning-right.test.tsx#L41)
- `resize` [X3](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L337)
- `selection` [X4](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L395)
- `right` [CP21](../../apps/storybook-grid/stories/__tests__/visual/column-pinning-right.test.tsx#L70)
- `leaf` [CP13](../../apps/storybook-grid/stories/__tests__/visual/column-pinning-nested.test.tsx#L31)
- `footer` [CP31](../../apps/storybook-grid/stories/__tests__/visual/column-pinning-footer.test.tsx#L51)

#### plugins.sizing

- `cancel-drag` [SS12](../../apps/storybook-grid/stories/__tests__/visual/action-sessions.test.tsx#L252)
- `drag` [CR6](../../apps/storybook-grid/stories/__tests__/visual/column-resizing.test.tsx#L213)
- `fit` [AZ1](../../apps/storybook-grid/stories/__tests__/visual/column-autosize.test.tsx#L98)
- `disabled` [CR1](../../apps/storybook-grid/stories/__tests__/visual/column-resizing.test.tsx#L168)
- `grip` [CR2](../../apps/storybook-grid/stories/__tests__/visual/column-resizing.test.tsx#L179)
- `double-click` [AZ2](../../apps/storybook-grid/stories/__tests__/visual/column-autosize.test.tsx#L126)
- `menu` [AZ3](../../apps/storybook-grid/stories/__tests__/visual/column-autosize.test.tsx#L136)

#### plugins.visibility

- `descendants` [CV7](../../tests/integration/columnVisibility.test.ts#L126)
- `reset` [CV11](../../tests/integration/columnVisibility.test.ts#L152)
- `filtered-root` [тест](../../apps/storybook-grid/stories/__tests__/visual/feature-controllers.test.tsx#L74)
- `last` [HA1](../../apps/storybook-grid/stories/__tests__/visual/hide-all-columns.test.tsx#L107)
- `settings` [CV1](../../apps/storybook-grid/stories/__tests__/visual/column-visibility.test.tsx#L195)
- `open` [CV2](../../apps/storybook-grid/stories/__tests__/visual/column-visibility.test.tsx#L217)
- `leaf` [CV5](../../apps/storybook-grid/stories/__tests__/visual/column-visibility.test.tsx#L368)
- `group` [CV6](../../tests/integration/columnVisibility.test.ts#L109)

#### plugins.aggregation

- `recalculate` [CT13](../../apps/storybook-grid/stories/__tests__/visual/column-totals.test.tsx#L171)
- `descendants` [AG1](../../tests/integration/aggregationScope.dom.test.tsx#L105)
- `footer` [CT2](../../apps/storybook-grid/stories/__tests__/visual/column-totals.test.tsx#L127)
- `override` [SU1](../../tests/integration/columnAggregation.dom.test.tsx#L97)
- `groups` [SU2](../../tests/integration/columnAggregation.dom.test.tsx#L116)
- `footer-content` [CT3](../../apps/storybook-grid/stories/__tests__/visual/column-totals.test.tsx#L138)

#### plugins.pagination

- `late-page` [SP3](../../tests/integration/serverPagination.dom.test.tsx#L188)
- `request-state` [FCTL3](../../apps/storybook-grid/stories/__tests__/visual/feature-controllers.test.tsx#L202)
- `edges` [PG2](../../apps/storybook-grid/stories/__tests__/visual/pagination.test.tsx#L98)
- `unknown` [SP4](../../apps/storybook-grid/stories/__tests__/visual/server-pagination.test.tsx#L195)
- `draft` [SP6](../../apps/storybook-grid/stories/__tests__/visual/server-pagination.test.tsx#L286)
- `reveal` [SP7](../../apps/storybook-grid/stories/__tests__/visual/server-pagination.test.tsx#L327)
- `once` [FCTL2](../../apps/storybook-grid/stories/__tests__/visual/feature-controllers.test.tsx#L189)
- `keys` [PJ3](../../apps/storybook-grid/stories/__tests__/visual/page-numbers.test.tsx#L152)
- `loading` [SP2](../../apps/storybook-grid/stories/__tests__/visual/server-pagination.test.tsx#L158)

#### plugins.infinite-scroll

- `conditions` [IS7](../../apps/storybook-grid/stories/__tests__/visual/infinite-scroll.test.tsx#L502)
- `remount` [тест](../../apps/storybook-grid/stories/__tests__/visual/infinite-scroll.test.tsx#L277)
- `count` [IS9](../../apps/storybook-grid/stories/__tests__/visual/infinite-scroll.test.tsx#L545)
- `inert-tail` [IS12](../../apps/storybook-grid/stories/__tests__/visual/infinite-scroll.test.tsx#L653)
- `threshold` [IS1](../../apps/storybook-grid/stories/__tests__/visual/infinite-scroll.test.tsx#L240)
- `tail` [IS2](../../apps/storybook-grid/stories/__tests__/visual/infinite-scroll.test.tsx#L309)
- `append` [IS3](../../apps/storybook-grid/stories/__tests__/visual/infinite-scroll.test.tsx#L383)
- `failure` [IS4](../../apps/storybook-grid/stories/__tests__/visual/infinite-scroll.test.tsx#L428)
- `busy` [IS5](../../tests/integration/infiniteScroll.test.tsx#L76)
- `finished` [IS6](../../tests/integration/infiniteScroll.test.tsx#L181)

#### plugins.scroll

- `axes` [тест](../../apps/storybook-grid/stories/__tests__/visual/panel-controls.test.tsx#L111)
- `threshold` [BT1](../../apps/storybook-grid/stories/__tests__/visual/back-to-top.test.tsx#L227)
- `content` [BT6](../../apps/storybook-grid/stories/__tests__/visual/back-to-top.test.tsx#L337)
- `horizontal` [BT7](../../apps/storybook-grid/stories/__tests__/visual/back-to-top.test.tsx#L364)
- `focus` [BT8](../../apps/storybook-grid/stories/__tests__/visual/back-to-top.test.tsx#L394)

#### plugins.failure-log

- `show-target` [JR3](../../apps/storybook-grid/stories/__tests__/visual/failure-log.test.tsx#L424)
- `keyboard` [LITM5](../../apps/storybook-grid/stories/__tests__/visual/failure-log.test.tsx#L264)
- `retry` [E06](../../apps/grid-e2e/e2e/consumer.spec.ts#L153)
- `details` [JR2](../../apps/storybook-grid/stories/__tests__/visual/failure-log.test.tsx#L356)
- `resolved` [JR4](../../tests/integration/failureLog.dom.test.tsx#L62)
- `labels` [JR5](../../tests/integration/failureLog.dom.test.tsx#L113)

#### plugins.drafts

- `apply-open` [DR18](../../apps/storybook-grid/stories/__tests__/visual/manual-save.test.tsx#L288)
- `values` [DR15](../../apps/storybook-grid/stories/__tests__/visual/manual-save.test.tsx#L156)
- `export` [DR34](../../apps/storybook-grid/stories/__tests__/visual/row-drafts.test.tsx#L389)
- `range` [DR40](../../apps/storybook-grid/stories/__tests__/visual/row-drafts.test.tsx#L492)
- `count` [DR11](../../apps/storybook-grid/stories/__tests__/visual/unsaved-changes.test.tsx#L107)
- `insert` [DR29](../../apps/storybook-grid/stories/__tests__/visual/row-drafts.test.tsx#L185)
- `window` [DR56](../../apps/storybook-grid/stories/__tests__/visual/unsaved-changes.test.tsx#L222)

#### plugins.history

- `conflict` [UD8](../../tests/integration/editHistory.dom.test.tsx#L476)
- `record` [UD2](../../tests/integration/editHistory.dom.test.tsx#L289)
- `shortcuts` [UD13](../../apps/storybook-grid/stories/__tests__/visual/edit-history.test.tsx#L455)
- `resort` [UD45](../../apps/storybook-grid/stories/__tests__/visual/edit-history.test.tsx#L396)
- `busy` [тест](../../tests/integration/editHistory.dom.test.tsx#L594)
- `pending` [UD3](../../tests/integration/editHistory.dom.test.tsx#L337)
- `list` [UD20](../../apps/storybook-grid/stories/__tests__/visual/edit-history.test.tsx#L239)
- `lazy` [UD29](../../apps/storybook-grid/stories/__tests__/visual/edit-history-rows.test.tsx#L291)

#### plugins.server

- `evicted` [SD8](../../tests/integration/serverRowModel.test.ts#L92)
- `retry-window` [SD39](../../tests/integration/serverRowModel.test.ts#L116)
- `known` [SD3](../../apps/storybook-grid/stories/__tests__/visual/server-row-model.test.tsx#L359)
- `retry` [SA9](../../apps/storybook-grid/stories/__tests__/visual/server-actions.test.tsx#L302)
- `reset` [SP5](../../apps/storybook-grid/stories/__tests__/visual/server-pagination.test.tsx#L226)
- `params` [SD4](../../apps/storybook-grid/stories/__tests__/visual/server-row-model.test.tsx#L400)
- `anchor` [RT8](../../apps/storybook-grid/stories/__tests__/visual/server-transactions.test.tsx#L143)
- `progress` [SA19](../../apps/storybook-grid/stories/__tests__/visual/server-actions.test.tsx#L262)

#### plugins.filtering

- `interval` [FL6](../../tests/integration/filtering.test.ts#L120)
- `text` [FL4](../../tests/integration/filtering.test.ts#L91)
- `dates` [DF1](../../apps/storybook-grid/stories/__tests__/visual/filtering-dates.test.tsx#L246)
- `options` [SF1](../../apps/storybook-grid/stories/__tests__/visual/filtering-options.test.tsx#L362)
- `option-values` [SF6](../../apps/storybook-grid/stories/__tests__/visual/filtering-options.test.tsx#L415)
- `empty` [FL5](../../tests/integration/filtering.test.ts#L115)
- `draft` [DR6](../../apps/storybook-grid/stories/__tests__/visual/filter-drafts.test.tsx#L175)
- `apply` [FD1](../../apps/storybook-grid/stories/__tests__/visual/filter-apply.test.tsx#L217)

#### plugins.search

- `custom-format` [QTN3](../../tests/integration/quickSearchJoined.test.ts#L201)
- `delay` [FCTL1](../../apps/storybook-grid/stories/__tests__/visual/feature-controllers.test.tsx#L168)
- `sorted` [E07](../../apps/grid-e2e/e2e/consumer.spec.ts#L181)
- `repeated` [QTN1](../../tests/integration/quickSearchJoined.test.ts#L186)
- `zero` [QTN2](../../tests/integration/quickSearchJoined.test.ts#L194)
- `hint` [QS2](../../apps/storybook-grid/stories/__tests__/visual/quick-search-hint.test.tsx#L77)

#### plugins.export

- `csv-download` [E09](../../apps/grid-e2e/e2e/export.spec.ts#L46)
- `xlsx-download` [E10](../../apps/grid-e2e/e2e/export.spec.ts#L74)
- `worker-parity` [XZ2](../../apps/storybook-grid/stories/__tests__/visual/export-xlsx-worker.test.ts#L46)
- `worker-abort` [XZ3](../../apps/storybook-grid/stories/__tests__/visual/export-xlsx-worker.test.ts#L66)
- `worker-fallback` [XZ4](../../apps/storybook-grid/stories/__tests__/visual/export-xlsx-worker.test.ts#L100)
- `async` [XL7](../../apps/storybook-grid/stories/__tests__/visual/export-xlsx.test.tsx#L97)
- `unmount` [XV11](../../apps/storybook-grid/stories/__tests__/visual/server-export.test.tsx#L106)
- `error` [XV7](../../apps/storybook-grid/stories/__tests__/visual/server-export.test.tsx#L180)
- `pinned` [тест](../../tests/integration/export.test.ts#L337)
- `headless` [PB8](../../tests/integration/export.test.ts#L125)
- `excel` [XL9](../../apps/storybook-grid/stories/__tests__/visual/export-xlsx.test.tsx#L131)
- `worker` [XZ1](../../apps/storybook-grid/stories/__tests__/visual/export-xlsx-worker.test.ts#L38)
- `cancel` [XV6](../../apps/storybook-grid/stories/__tests__/visual/server-export.test.tsx#L126)

#### plugins.summary

- `modes` [client](../../apps/storybook-grid/stories/__tests__/visual/status-summary-navigation.test.tsx#L7), [pagination](../../apps/storybook-grid/stories/__tests__/visual/status-summary-navigation.test.tsx#L7), [infinite](../../apps/storybook-grid/stories/__tests__/visual/status-summary-navigation.test.tsx#L7)
- `custom` [VW21](../../tests/integration/statusSummary.test.ts#L11)
- `preview` [тест](../../tests/integration/statusSummary.test.ts#L33)
- `sources` [VW29](../../apps/storybook-grid/stories/__tests__/visual/status-bar.test.tsx#L98)

#### plugins.row-drag

- `group-failure` [GM4](../../apps/storybook-grid/stories/__tests__/visual/row-group-move.test.tsx#L158)
- `window` [D35](../../apps/storybook-grid/stories/__tests__/visual/row-dragging-window.test.tsx#L151)
- `page` [X9](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx#L623)
- `hold` [D36](../../apps/storybook-grid/stories/__tests__/visual/row-dragging-window.test.tsx#L173)
- `group` [GM2](../../apps/storybook-grid/stories/__tests__/visual/row-group-move.test.tsx#L126)
- `query` [X15](../../apps/storybook-grid/stories/__tests__/visual/server-row-dragging.test.tsx#L206)

#### plugins.column-drag

- `revert` [CO3](../../apps/storybook-grid/stories/__tests__/visual/column-drag-async.test.tsx#L259)
- `siblings` [ND1](../../apps/storybook-grid/stories/__tests__/visual/column-dragging-nested.test.tsx#L119)
- `async` [CO1](../../apps/storybook-grid/stories/__tests__/visual/column-drag-async.test.tsx#L180)
- `group` [ND2](../../apps/storybook-grid/stories/__tests__/visual/column-dragging-nested.test.tsx#L132)
- `waiting` [CO2](../../apps/storybook-grid/stories/__tests__/visual/column-drag-async.test.tsx#L221)
- `enabled` [D16](../../apps/storybook-grid/stories/__tests__/visual/column-dragging.test.tsx#L183)

#### plugins.labels

- `editor-labels` [ED19](../../apps/storybook-grid/stories/__tests__/visual/option-editors.test.tsx#L625)
- `dictionary` [AN16](../../tests/integration/actionCatalog.dom.test.tsx#L580)
- `partial` [AN15](../../apps/storybook-grid/stories/__tests__/visual/localization.test.tsx#L311)
- `unknown` [AN14](../../tests/integration/actionCatalog.dom.test.tsx#L551)

### UI Kit

#### ui.locale

- `resume` [тест](../../apps/storybook-ui/stories/__tests__/visual/ui-locale.test.tsx#L18)
- `nested` [UIL1](../../apps/storybook-ui/stories/__tests__/visual/ui-locale.test.tsx#L54)
- `portal` [UIL2](../../apps/storybook-ui/stories/__tests__/visual/ui-locale.test.tsx#L95)
- `regional` [UIL3](../../apps/storybook-ui/stories/__tests__/visual/ui-locale.test.tsx#L144)
- `range-draft` [тест](../../apps/storybook-ui/stories/__tests__/visual/date-time-range-field.test.tsx#L86)

#### ui.portals

- `hosts` [тест](../../apps/storybook-ui/stories/__tests__/visual/popover.test.tsx#L24)
- `nested` [NPL1](../../apps/storybook-grid/stories/__tests__/visual/nested-select.test.tsx#L64)
- `layers` [ZLY1](../../apps/storybook-ui/stories/__tests__/visual/popup-layers.test.tsx#L35)
- `escape` [DCMP21](../../apps/storybook-grid/stories/__tests__/visual/nested-select.test.tsx#L129)
- `overlap` [ZLY2](../../apps/storybook-ui/stories/__tests__/visual/popup-layers.test.tsx#L51)

#### ui.buttons

- `link` [BN14](../../apps/storybook-grid/stories/__tests__/visual/button.test.tsx#L186)
- `pending` [BS1](../../apps/storybook-ui/stories/__tests__/visual/button-states.test.tsx#L48)
- `icon` [IXS1](../../apps/storybook-ui/stories/__tests__/visual/button-interactions.test.tsx#L185)
- `locked` [BS2](../../apps/storybook-ui/stories/__tests__/visual/button-states.test.tsx#L58)
- `restore` [BS19](../../apps/storybook-ui/stories/__tests__/visual/button-states.test.tsx#L79)

#### ui.links

- `activation` [тест](../../apps/storybook-ui/stories/__tests__/visual/text-link.test.tsx#L12)
- `wrap` [TLW1](../../apps/storybook-ui/stories/__tests__/visual/text-link.test.tsx#L37)
- `file` [TLW2](../../apps/storybook-ui/stories/__tests__/visual/text-link.test.tsx#L65)

#### ui.bubble

- `format-change` [тест](../../apps/storybook-ui/stories/__tests__/visual/bubble.test.tsx#L26)
- `dot` [UIREV10](../../apps/storybook-ui/stories/__tests__/visual/bubble.test.tsx#L8)
- `width` [BWI1](../../apps/storybook-ui/stories/__tests__/visual/bubble.test.tsx#L71)
- `limits` [BWI2](../../apps/storybook-ui/stories/__tests__/visual/bubble.test.tsx#L99)
- `content` [тест](../../apps/storybook-ui/stories/__tests__/visual/bubble.test.tsx#L44)

#### ui.tags

- `reflow` [TGM2](../../apps/storybook-ui/stories/__tests__/visual/tag-motion.test.tsx#L71)
- `rollback` [TGM3](../../apps/storybook-ui/stories/__tests__/visual/tag-motion.test.tsx#L123)
- `focus` [TAG10](../../apps/storybook-ui/stories/__tests__/visual/tag-navigation.test.tsx#L76)
- `backspace` [CBO7](../../apps/storybook-ui/stories/__tests__/visual/combobox.test.tsx#L107)
- `keyboard` [TGP1](../../apps/storybook-ui/stories/__tests__/visual/tag.test.tsx#L16)
- `exit` [TGM1](../../apps/storybook-ui/stories/__tests__/visual/tag-motion.test.tsx#L35)
- `controlled` [CBO8](../../apps/storybook-ui/stories/__tests__/visual/tag-navigation.test.tsx#L94)

#### ui.segments

- `radio` [SG1](../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx#L261)
- `width` [SLO1](../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx#L113)
- `clipped` [SLO2](../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx#L175)
- `links` [SG8](../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx#L207)
- `rapid` [SG10](../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx#L238)
- `view` [SG11](../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx#L250)

#### ui.progress

- `action-name` [PGL1](../../apps/storybook-ui/stories/__tests__/visual/pending-motion.test.tsx#L12)
- `default` [SKL1](../../tools/storybook/stories/__tests__/visual/skeleton-ui.test.tsx#L13)
- `shape` [SKL2](../../tools/storybook/stories/__tests__/visual/skeleton-ui.test.tsx#L30)
- `size` [SPNR1](../../apps/storybook-ui/stories/__tests__/visual/spinner-ui.test.tsx#L11)
- `geometry` [SKL3](../../tools/storybook/stories/__tests__/visual/skeleton-ui.test.tsx#L79)
- `status` [SPNR2](../../apps/storybook-ui/stories/__tests__/visual/spinner-ui.test.tsx#L23)

#### ui.list

- `append` [ASL3](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx#L222)
- `initial` [ASL1](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx#L131)
- `limit` [LBR1](../../apps/storybook-ui/stories/__tests__/visual/listBox.test.tsx#L26)
- `resize` [VLH2](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx#L82)
- `end` [E05](../../apps/grid-e2e/e2e/consumer.spec.ts#L94)
- `growth` [тест](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx#L66)
- `explicit` [LBX1](../../apps/storybook-ui/stories/__tests__/visual/listBox.test.tsx#L107)
- `threshold` [VLH3](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx#L116)
- `refresh` [CKL1](../../apps/storybook-ui/stories/__tests__/visual/listBoxStates.test.tsx#L75)

#### ui.select

- `saving` [тест](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx#L455)
- `close` [SELX1](../../apps/storybook-ui/stories/__tests__/visual/select.test.tsx#L77)
- `busy` [STX2](../../apps/storybook-ui/stories/__tests__/visual/selectTrigger.test.tsx#L112)
- `keyboard` [Select](../../apps/storybook-ui/stories/__tests__/visual/option-hint.test.tsx#L75)
- `hover` [OLH4](../../apps/storybook-ui/stories/__tests__/visual/option-hint.test.tsx#L93)
- `filter` [SELX2](../../apps/storybook-ui/stories/__tests__/visual/select.test.tsx#L109)
- `ref` [STX1](../../apps/storybook-ui/stories/__tests__/visual/selectTrigger.test.tsx#L92)
- `independent` [тест](../../apps/storybook-ui/stories/__tests__/visual/select.test.tsx#L40)

#### ui.combobox

- `saving` [тест](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx#L472)
- `keys` [CBX1](../../apps/storybook-ui/stories/__tests__/visual/combobox.test.tsx#L303)
- `clear` [CBX4](../../apps/storybook-ui/stories/__tests__/visual/combobox.test.tsx#L238)
- `filter` [CBP2](../../apps/storybook-ui/stories/__tests__/visual/combobox.test.tsx#L273)
- `composition` [Combobox](../../apps/storybook-ui/stories/__tests__/visual/option-hint.test.tsx#L75)
- `long` [CBO5](../../apps/storybook-ui/stories/__tests__/visual/combobox.test.tsx#L25)
- `resize` [CBM1](../../apps/storybook-ui/stories/__tests__/visual/combobox-motion.test.tsx#L51)
- `window` [LKP3](../../apps/storybook-ui/stories/__tests__/visual/lookupContent.test.tsx#L27)

#### ui.form

- `shadowed` [тест](../../apps/storybook-ui/stories/__tests__/visual/form-validation.test.tsx#L108)
- `submit` [UFM1](../../apps/storybook-ui/stories/__tests__/visual/form-validation.test.tsx#L16)
- `focus` [UFM2](../../apps/storybook-ui/stories/__tests__/visual/form-validation.test.tsx#L49)
- `reset` [UFM3](../../apps/storybook-ui/stories/__tests__/visual/form-validation.test.tsx#L81)
- `last` [SFM2](../../apps/storybook-ui/stories/__tests__/visual/segmented-form.test.tsx#L91)
- `waiting` [SFM3](../../apps/storybook-ui/stories/__tests__/visual/segmented-form.test.tsx#L113)

#### ui.field

- `slot-focus` [FLD4](../../apps/storybook-grid/stories/__tests__/visual/field.test.tsx#L31)
- `content` [UCT1](../../apps/storybook-ui/stories/__tests__/visual/inline-composition.test.tsx#L17)
- `motion` [FHM1](../../apps/storybook-ui/stories/__tests__/visual/field-motion.test.tsx#L34)
- `validation` [FHM2](../../apps/storybook-ui/stories/__tests__/visual/field-motion.test.tsx#L92)
- `interrupt` [FHM3](../../apps/storybook-ui/stories/__tests__/visual/field-motion.test.tsx#L123)
- `inset` [FGE1](../../apps/storybook-ui/stories/__tests__/visual/field-geometry.test.tsx#L44)

#### ui.text

- `line-endings` [TXA3](../../apps/storybook-ui/stories/__tests__/visual/text-area.test.tsx#L83)
- `labels` [TXFP1](../../apps/storybook-ui/stories/__tests__/visual/text-field.test.tsx#L44)
- `paragraphs` [TXA1](../../apps/storybook-ui/stories/__tests__/visual/text-area.test.tsx#L18)
- `ime` [TXFP2](../../apps/storybook-ui/stories/__tests__/visual/text-field.test.tsx#L119)
- `growth` [TXA2](../../apps/storybook-ui/stories/__tests__/visual/text-area.test.tsx#L61)
- `external` [TXFP5](../../apps/storybook-ui/stories/__tests__/visual/text-field.test.tsx#L156)

#### ui.search

- `line-breaks` [тест](../../apps/storybook-ui/stories/__tests__/visual/search-field.test.tsx#L17)
- `clear` [QSF1](../../apps/storybook-ui/stories/__tests__/visual/search-field.test.tsx#L47)
- `submit` [QSF2](../../apps/storybook-ui/stories/__tests__/visual/search-field.test.tsx#L80)
- `escape` [QSF3](../../apps/storybook-ui/stories/__tests__/visual/search-field.test.tsx#L121)
- `locked` [QSF4](../../apps/storybook-ui/stories/__tests__/visual/search-field.test.tsx#L173)

#### ui.phone

- `paste` [PHF3](../../apps/storybook-ui/stories/__tests__/visual/phone-field.test.tsx#L207)
- `commit` [PHF4](../../apps/storybook-ui/stories/__tests__/visual/phone-field.test.tsx#L234)
- `validation` [PHF10](../../apps/storybook-ui/stories/__tests__/visual/phone-field.test.tsx#L60)
- `zero` [PHF1](../../apps/storybook-ui/stories/__tests__/visual/phone-field.test.tsx#L106)
- `country` [PHF2](../../apps/storybook-ui/stories/__tests__/visual/phone-field.test.tsx#L114)
- `flag` [PHF12](../../apps/storybook-ui/stories/__tests__/visual/phone-flag.test.tsx#L11)

#### ui.textarea-popover

- `delegate` [UIKB24](../../apps/storybook-ui/stories/__tests__/visual/text-area-popover.test.tsx#L268)
- `rollback` [UIREV1](../../apps/storybook-ui/stories/__tests__/visual/text-area-popover.test.tsx#L80)
- `outside` [TAPV1](../../apps/storybook-ui/stories/__tests__/visual/text-area-popover.test.tsx#L142)
- `adapters` [TAPV3](../../apps/storybook-ui/stories/__tests__/visual/text-area-popover.test.tsx#L239)
- `endings` [UIREV3](../../apps/storybook-ui/stories/__tests__/visual/text-area-popover.test.tsx#L120)
- `focus` [TAPV2](../../apps/storybook-ui/stories/__tests__/visual/text-area-popover.test.tsx#L164)
- `nested` [тест](../../apps/storybook-ui/stories/__tests__/visual/text-area-popover.test.tsx#L53)

#### ui.numbers

- `draft-locale` [NUMF3](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx#L238)
- `invalid` [NUMF41](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx#L110)
- `cancel` [NUMF27](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx#L931)
- `composition` [number](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx#L77), [decimal](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx#L77)
- `partial` [NUMF42](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx#L125)
- `type` [NUMF1](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx#L194)
- `precision` [NUMF2](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx#L212)

#### ui.calendar

- `unavailable` [CALP3](../../apps/storybook-ui/stories/__tests__/visual/calendar-public.test.tsx#L195)
- `range` [CALP1](../../apps/storybook-ui/stories/__tests__/visual/calendar-public.test.tsx#L54)
- `invalid-input` [CALP9](../../apps/storybook-ui/stories/__tests__/visual/calendar-adapter.test.tsx#L53)
- `month` [CALP2](../../apps/storybook-ui/stories/__tests__/visual/calendar-public.test.tsx#L97)
- `corners` [CALP5](../../apps/storybook-ui/stories/__tests__/visual/calendar-public.test.tsx#L20)
- `width` [CALP6](../../apps/storybook-ui/stories/__tests__/visual/calendar-public.test.tsx#L123)
- `dst` [CALP8](../../apps/storybook-ui/stories/__tests__/visual/calendar-adapter.test.tsx#L25)
- `middle` [PK23](../../apps/storybook-ui/stories/__tests__/visual/calendar-range.test.tsx#L28)

#### ui.time

- `minute` [SEG5](../../apps/storybook-ui/stories/__tests__/visual/segment-edit.test.tsx#L181)
- `step` [TMF1](../../apps/storybook-ui/stories/__tests__/visual/time-field.test.tsx#L36)
- `session` [TMF2](../../apps/storybook-ui/stories/__tests__/visual/time-field.test.tsx#L52)
- `readonly` [TMF3](../../apps/storybook-ui/stories/__tests__/visual/time-field.test.tsx#L169)
- `malformed` [SEG4](../../apps/storybook-ui/stories/__tests__/visual/segment-edit.test.tsx#L158)

#### ui.date

- `pending-month` [DTF4](../../apps/storybook-ui/stories/__tests__/visual/date-field.test.tsx#L120)
- `locale` [DTF1](../../apps/storybook-ui/stories/__tests__/visual/date-field.test.tsx#L51)
- `local` [DTM1](../../apps/storybook-ui/stories/__tests__/visual/date-time-field.test.tsx#L71)
- `restore` [DTF2](../../apps/storybook-ui/stories/__tests__/visual/date-field.test.tsx#L74)
- `session` [DTM2](../../apps/storybook-ui/stories/__tests__/visual/date-time-field.test.tsx#L116)
- `invalid` [DTF3](../../apps/storybook-ui/stories/__tests__/visual/date-field.test.tsx#L102)

#### ui.date-range

- `pending-month` [DRF4](../../apps/storybook-ui/stories/__tests__/visual/date-range-field.test.tsx#L150)
- `focus` [DRF1](../../apps/storybook-ui/stories/__tests__/visual/date-range-field.test.tsx#L52)
- `clocks` [DTR1](../../apps/storybook-ui/stories/__tests__/visual/date-time-range-field.test.tsx#L121)
- `partial` [SFM1](../../apps/storybook-ui/stories/__tests__/visual/segmented-form.test.tsx#L72)
- `open` [DRF2](../../apps/storybook-ui/stories/__tests__/visual/date-range-field.test.tsx#L104)
- `navigate` [DTR2](../../apps/storybook-ui/stories/__tests__/visual/date-time-range-field.test.tsx#L138)
- `malformed` [RFE3](../../apps/storybook-ui/stories/__tests__/visual/range-edit.test.tsx#L198)
- `interior` [DRF3](../../apps/storybook-ui/stories/__tests__/visual/date-range-field.test.tsx#L128)

#### ui.choice

- `required-switch` [тест](../../apps/storybook-ui/stories/__tests__/visual/choice-form.test.tsx#L217)
- `independent` [SLP7](../../apps/storybook-ui/stories/__tests__/visual/selection.test.tsx#L202)
- `composition` [CHCT1](../../apps/storybook-ui/stories/__tests__/visual/choice-form.test.tsx#L13)
- `keys` [RGK1](../../apps/storybook-ui/stories/__tests__/visual/radio-form.test.tsx#L8)
- `reset` [RGK2](../../apps/storybook-ui/stories/__tests__/visual/radio-form.test.tsx#L56)
- `nested` [CBG1](../../apps/storybook-ui/stories/__tests__/visual/checkboxGroup.test.tsx#L92)
- `invalid` [CBG2](../../apps/storybook-ui/stories/__tests__/visual/checkboxGroup.test.tsx#L108)
- `serialize` [CBG3](../../apps/storybook-ui/stories/__tests__/visual/checkboxGroup.test.tsx#L144)

#### ui.alert

- `timer` [AO19](../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx#L432)
- `resize` [ARF2](../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx#L128)
- `actions` [280](../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx#L92), [360](../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx#L92), [480](../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx#L92)
- `unbroken` [ARF3](../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx#L171)
- `exit` [LE24](../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx#L224)

#### ui.stub

- `empty-role` [UIKB30](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx#L332)
- `retry` [CKL2](../../apps/storybook-ui/stories/__tests__/visual/listBoxStates.test.tsx#L217)
- `illustration` [CKL4](../../apps/storybook-ui/stories/__tests__/visual/listBoxStates.test.tsx#L148)
- `reason` [CKL5](../../apps/storybook-ui/stories/__tests__/visual/listBoxStates.test.tsx#L179)
- `wrap` [ES20](../../apps/storybook-grid/stories/__tests__/visual/stubs.test.tsx#L341)
- `keyboard` [ES21](../../apps/storybook-grid/stories/__tests__/visual/stubs.test.tsx#L382)
- `motion` [ES22](../../apps/storybook-grid/stories/__tests__/visual/stubs.test.tsx#L428)

#### ui.tooltip

- `readable` [THC6](../../apps/storybook-ui/stories/__tests__/visual/tooltip-lifecycle.test.tsx#L213)
- `description` [THC1](../../apps/storybook-ui/stories/__tests__/visual/tooltip-lifecycle.test.tsx#L10)
- `escape` [THC2](../../apps/storybook-ui/stories/__tests__/visual/tooltip-lifecycle.test.tsx#L45)
- `clipping` [THC4](../../apps/storybook-ui/stories/__tests__/visual/tooltip-lifecycle.test.tsx#L111)
- `active` [THC3](../../apps/storybook-ui/stories/__tests__/visual/tooltip-lifecycle.test.tsx#L71)
- `exclusive` [TEX1](../../apps/storybook-ui/stories/__tests__/visual/selectTrigger.test.tsx#L52)
- `zero` [THC5](../../apps/storybook-ui/stories/__tests__/visual/tooltip-lifecycle.test.tsx#L139)

#### ui.panels

- `nested-escape` [POV5](../../apps/storybook-ui/stories/__tests__/visual/popover.test.tsx#L226)
- `open` [POV1](../../apps/storybook-ui/stories/__tests__/visual/popover.test.tsx#L113)
- `back` [PSTK1](../../apps/storybook-ui/stories/__tests__/visual/panel-stack.test.tsx#L158)
- `composition` [тест](../../apps/storybook-ui/stories/__tests__/visual/panel-stack.test.tsx#L175)
- `outside` [POV2](../../apps/storybook-ui/stories/__tests__/visual/popover.test.tsx#L150)
- `limits` [POV3](../../apps/storybook-ui/stories/__tests__/visual/popover.test.tsx#L166)
- `reverse` [PSTK8](../../apps/storybook-ui/stories/__tests__/visual/panel-stack.test.tsx#L103)
- `prune` [UIREV5](../../apps/storybook-ui/stories/__tests__/visual/panel-stack.test.tsx#L8)

#### ui.menu

- `dynamic` [MSEC7](../../tools/storybook/stories/__tests__/visual/menu-section-ui.test.tsx#L346)
- `lost-trigger` [MSEC9](../../tools/storybook/stories/__tests__/visual/menu-section-ui.test.tsx#L373)
- `back` [MSEC1](../../tools/storybook/stories/__tests__/visual/menu-section-ui.test.tsx#L67)
- `retry` [MSEC2](../../tools/storybook/stories/__tests__/visual/menu-section-ui.test.tsx#L89)
- `tree` [MSEC6](../../tools/storybook/stories/__tests__/visual/menu-section-ui.test.tsx#L314)
- `check` [MSEC3](../../tools/storybook/stories/__tests__/visual/menu-section-ui.test.tsx#L139)
- `reopen` [MSEC5](../../tools/storybook/stories/__tests__/visual/menu-section-ui.test.tsx#L273)
- `roles` [UIKB27](../../apps/storybook-ui/stories/__tests__/visual/menu.test.tsx#L76)

#### ui.items

- `clipped-value` [NVIT3](../../apps/storybook-ui/stories/__tests__/visual/navigation-item.test.tsx#L124)
- `actions` [LITM2](../../apps/storybook-grid/stories/__tests__/visual/list-item.test.tsx#L28)
- `wrap` [NVIT5](../../apps/storybook-ui/stories/__tests__/visual/navigation-item.test.tsx#L57)
- `back` [NVIT1](../../apps/storybook-ui/stories/__tests__/visual/navigation-item.test.tsx#L76)
- `disabled` [NVIT2](../../apps/storybook-ui/stories/__tests__/visual/navigation-item.test.tsx#L99)
- `marker` [LITM1](../../apps/storybook-grid/stories/__tests__/visual/list-item.test.tsx#L11)
- `removal` [LITM3](../../apps/storybook-grid/stories/__tests__/visual/list-item.test.tsx#L96)
