# Плагины и слоты

## Общие адаптеры полей

Плагин получает подмену из контекста своей таблицы и передаёт её общему адаптеру. Контракты Select, Calendar и TimeField определены в [core/fieldRoles.ts](../../libs/grid/engine/src/values/fieldRoles.ts). Из shared запрещено импортировать реестр grid/controls/components даже ради типов. Встроенный контрол загружается только при отсутствии подмены.

Для справочника ядро при создании колонки регистрирует загрузчики в [core/lookup.ts](../../libs/grid/engine/src/values/lookup.ts). Редактор передаёт контекст строки, фильтр запрашивает варианты независимо. Это внутренний API ядра для плагинов по [ADR 0166](../decisions/0166-shared-layer-utils-and-kit.md).

## Раздельная поставка

Все пять пакетов поставляются в ESM и требуют Node.js 22.12.0 или новее ([ADR 0417](../decisions/0417-esm-workspace-packages.md)). В Node можно использовать `require()` с именованными экспортами. В 22.12.0 при этом возможно экспериментальное предупреждение. Для CommonJS-потребителей TypeScript используйте `module: node20` или `nodenext`.

В монорепозитории приложение подключает ядро и нужные фабрики одной версии ([ADR 0415](../decisions/0415-standalone-plugins.md)).

```tsx
import { DataGrid, useCreateTable } from '@quarelle/core'
import { columnSorting } from '@quarelle/plugins'

const table = useCreateTable({ data, columns, plugins: [columnSorting()] })
```

Для базовой таблицы достаточно первого импорта и вызова без `plugins`. Общие примитивы подключаются транзитивно. Перетаскивание поставляется в том же каталоге [по ADR 0421](../decisions/0421-unified-plugins.md). Используемые части dnd-kit встроены в архив. Сборки одной сортировки или закрепления исключают код перетаскивания.

Внутренние связи с ядром перечислены в [extensions.ts](../../packages/core/src/extensions.ts). Для расширения типов данных и словарей используются отдельные модули ядра. При добавлении плагина проверяйте `pnpm run check:packages` на архивах.

```tsx
import { rowPinning, rowDragging, columnDragging } from '@quarelle/plugins'

const plugins = [rowPinning(), rowDragging(), columnDragging()]
```

В приложениях с предварительной раздельной поставкой замените импорты из `@quarelle/drag` на `@quarelle/plugins` и удалите зависимость drag. Это касается обеих фабрик, параметров, хуков, подписей, `RowDragEnd` и `ROW_DRAGGING_COLUMN_ID`.

## Устройство плагина

**Плагин** Quarelle — это v9 `TableFeature` плюс конвенция рендеринга на **слотах** и
переопределениях рендера на уровне ячейки/заголовка. Потребителю плагин доставляется
записью `TablePlugin` (presence-based композиция,
[pluginEntry.ts](../../libs/grid/engine/src/extensions/pluginEntry.ts), ADR 0010): фрагмент карты фич живёт в
`entry.features`, а служебная колонка, тонкие опции, декларативные слоты/действия и
императивный `setup` — в остальных полях записи. Поля, которые ставят ядро и
`definePlugin` (`args`, `configure`, `stateSlices`…), — во внутренней `PluginEntry`,
не в публичном типе ([ADR 0164](../decisions/0164-core-options-and-public-plugin-entry.md)).

Хранилище [представлений плагинов](../../libs/grid/engine/src/extensions/pluginViews.ts) принимает
записи по внутреннему контракту `ViewSource`. Для выбора активных представлений ему
достаточно `id`, `enabled` и `views`. Тип этого входа объявлен рядом с хранилищем,
чтобы в декларациях `CommonOptions` не возникала обратная зависимость от сборки фич.
Таблица передаёт исходные записи без копирования. Роли разделены по идентификаторам
плагинов, за исключением общего для одной таблицы загрузчика `ActionMenus`.

### Параметры фабрики

В `definePlugin<Options>()` объявляйте параметры своего плагина. Ядро добавляет
`enabled?: boolean` к аргументам фабрики и её обработчиков. Прежние объявления
`enabled?: boolean` можно оставить.

```ts
import { definePlugin } from '@quarelle/core'

const favorites = definePlugin<{ onChange: (id: string) => void }>()({
  id: 'favorites',
  hooks: ({ onChange }) => ({ onChange }),
})

const badge = definePlugin<{ color?: string }>()({
  id: 'badge',
  options: ({ color }) => ({ badgeColor: color ?? 'blue' }),
})

const plugins = [favorites({ onChange: saveFavorite, enabled: false }), badge()]
```

Если хотя бы один параметр обязателен, передайте объект с этим параметром даже
при `enabled: false`. Ядро собирает опции и для выключенного плагина. Его обработчики
и слоты при этом не активируются. Для плагина без собственных параметров достаточно `definePlugin()`.

Результат фабрики имеет тип `TablePlugin<TFeatures>`. Сохраняйте выведенный тип
при передаче фабрики в `useCreateTable`, чтобы TypeScript видел методы её фич.
Поля `args`, `configure`, `views` и `stateSlices` служат для внутренней сборки.
См. [ADR 0448](../decisions/0448-plugin-factory-types.md).

### Отдельная конфигурация

Если конфигурацию нужно вынести из вызова, проверьте объект через `satisfies`.
Так TypeScript проверит ключи и параметры обработчиков и сохранит точный тип результата.
Без собственных параметров достаточно `satisfies DefinePluginConfig`.

```ts
import { definePlugin, type DefinePluginConfig } from '@quarelle/core'

type FavoritesOptions = { onChange: (id: string) => void }

const config = {
  id: 'favorites',
  hooks: ({ onChange }) => ({ onChange }),
} satisfies DefinePluginConfig<FavoritesOptions>

export const favorites = definePlugin<FavoritesOptions>()(config)
```

Когда компонент слота зависит от `hooks` или `state`, удобнее передать объект прямо
в вызов фабрики. Тогда TypeScript выведет типы каналов из соседних полей.
У отдельной конфигурации они задаются четвёртым и пятым параметрами типа.

Импорт `PluginFactoryBuilder<Options>` замените на `ReturnType<typeof definePlugin<Options>>`.
Если первый вызов уже сохранён в переменной, достаточно `typeof build` для
`const build = definePlugin<Options>()`. См. [ADR 0449](../decisions/0449-plugin-config.md).

## Жизненный цикл фичи (v9 `TableFeature`)

```ts
interface TableFeature {
  // однократно, при конструировании инстанса
  constructTableAPIs?(table): void // методы таблицы (getHooks, setRenderSlot, …)
  getDefaultTableOptions?(table): Partial<TableOptions>
  getDefaultColumnDef?(): Partial<ColumnDef>
  getInitialState?(initialState?): TableState

  // методы на ПРОТОТИПЫ (используют this) + начальные данные на инстанс
  assignColumnPrototype?(prototype, table): void
  assignHeaderPrototype?(prototype, table): void
  assignRowPrototype?(prototype, table): void
  assignCellPrototype?(prototype, table): void
  initColumnInstanceData?(column): void
  initHeaderInstanceData?(header): void
  initHeaderGroupInstanceData?(headerGroup): void
  initRowInstanceData?(row): void
  initCellInstanceData?(cell): void
}
```

> **Принципиальный сдвиг с v8:** методы теперь живут на **прототипах** и обращаются к
> `this` (нельзя деструктурировать), а собственные мутабельные данные объекта кладутся
> через `init*InstanceData` — вместо v8-хуков `create*`, замыкавших конкретный
> инстанс.

```mermaid
flowchart TB
    subgraph once["Однократно на инстанс таблицы"]
        GIS["getInitialState → засев состояния"]
        GDO["getDefaultTableOptions / getDefaultColumnDef"]
        CT["constructTableAPIs → аугментация инстанса"]
    end
    subgraph per["Прототипы + init данных объекта модели"]
        CCOL["assignColumnPrototype / initColumnInstanceData"]
        CH["assignHeaderPrototype / initHeader(Group)InstanceData"]
        CR["assignRowPrototype / initRowInstanceData"]
        CC["assignCellPrototype / initCellInstanceData"]
    end
    once --> per
```

> **Модель стоимости.** `constructTableAPIs` / `getDefaultTableOptions` /
> `getInitialState` выполняются **однократно**; `assign*Prototype` — тоже однократно
> (на прототип), но повешенные ими методы зовутся часто, а `init*InstanceData` бежит
> при каждом (пере)создании объекта — держите их дешёвыми.

### `commonFeature` — bootstrap-фича

`commonFeature` — always-on фича ядра; в `constructTableAPIs` она ставит расширения,
от которых зависят каждый другой плагин и UI:

- `table.getHooks()` → `table.options.hooks`
- `table.getRenderSlots()` → `table.options.slots`
- `table.getSlotActions()` → `table.options.slotActions` (дескрипторы действий, ADR 0024)
- `table.getContextMenuActions()` → `table.options.contextMenuActions` (пункты
  контекстного меню, ADR 0030)
- `table.options.stubEntries` — записи реестра заглушек пустой таблицы из поля `stubs`
  записей плагинов (ADR 0123); грид сводит их с записями ядра (`stubEntriesOf`) и
  показывает первую по приоритету с выполненным `when`
- `table.options.draftKinds` — виды черновиков из поля `draftKinds` записей плагинов (ADR 0178):
  как применить, сбросить, подписать и описать черновик своего вида; черновик вида без включённого
  владельца инертен. Срез черновиков — запись ядра `plugin:drafts`, методы `getDrafts`,
  `setDraft`, `discardDraft`. Вид может применить все свои записи разом (`applyAll` — пакет
  `onCommitEdits` у `cellValue`) и объявить открытую правку (`openKey`, `isOpen`): пульт
  считает её и «Применить всё» сначала её завершает. Черновики ячеек снимаются, когда строка
  ушла из данных; серверная модель удалённую строку от незагруженной не отличает — у неё их
  снимает транзакция `remove` (DR53). Правке строки, которой нет на сервере, сервер отказывает
  при применении своим текстом — обычным отказом: черновик остаётся, пока человек не сбросит
  правку из журнала или пульта (ADR 0227, §5).
  Вид с `rowMark` (`inserted`/`deleted`) помечает строку своей цели: ядро ставит ей
  `data-row-draft` (`useRowDraftMark`), тема рисует заливку новой и приглушение удалённой.
  Виды `rowInsert` и `rowDelete` `cellEditing` уходят тем же пакетом `onCommitEdits`, что и
  ячейки (поля `inserts`, `deletes`)
- `table.writeCells(changes, { source })` → `table.options.cellWriter` — исполнитель записи в
  ячейки, его кладёт в опции `cellEditing` (ADR 0219). Подробно — [ниже](#запись-в-ячейки).
- `notifyCellsWritten(table, record)` → `table.options.cellsWritten` — итог операции записи
  (сохранено, отклонено, «стоп»); сообщает `cellEditing`, слушает `editHistory` (ADR 0222).
  Подробно — [ниже](#история-правок).
- `table.getKeyboardActions()` → `table.options.keyboardActions` (клавиатурные
  действия ячеек: `Space`/`Enter`/`F2`, ADR 0021; упорядочены по `priority`). Поле
  `shortcut` действия (`{ combo, section, label }`) и `shortcuts` у `PluginKeysBody` ([ADR 0461](../decisions/0461-core-button-and-plugin-types.md))
  одновременно описывают сочетание для сводки; `core/shortcuts.ts` собирает только
  включённые вклады и ядро. Подпись клавиши и её `aria-keyshortcuts` выводит
  `core/keyboardShortcut.ts` по `keyboardPlatform` (ADR 0232, KX14, KX18–KX19)
- `table.reportPluginError(id, error)` → реестр ошибок плагинов: `logError` один раз
  на плагин + `status: 'error'` в снимке (ADR 0037, PE5). Компоненты слотов и служебных
  колонок ядро само рендерит в `PluginErrorBoundary` с `id` плагина (метку ставит
  `foldEntries`; PE1–PE2). Обёртка кэшируется по (шаблон, `id` плагина): новая ссылка
  `columns` не перемонтирует служебные ячейки (PE7–PE8). `setup` (PE3), `diagnose` (PE4) и `reconcile` (PE6) обёрнуты
  в `try/catch`.
- `table.getPluginDiagnostics()` → снимок `active`/`inert` (+`reason`) по каждой
  записи из `table.options.pluginDiagnostics`, считается на момент вызова через
  `diagnose` записи (ADR 0022, PC12–PC14)
- `table.setRenderSlot(params)` → регистрация слота на месте
- `table.reportAction(report)` → канал действий (ADR 0125): действие уходит в опцию
  `onDebugAction` с номером экземпляра; без слушателя метод возвращает `undefined` и
  `detail`-функцию не вызывает. Подробно — [ниже](#канал-действий).
- плюс хелперы: `getHeaderGroups` (флаги первой/последней группы через
  `initHeaderGroupInstanceData`), `getIsAnyColumnResizing` и флаги на
  колонку/заголовок/строку/ячейку через `assign*Prototype`.

### Канал действий

Что сделал пользователь, приложение или сам грид, видно опцией `onDebugAction`
(ADR 0125). Декларативные действия ядро сообщает само — плагину вызывать ничего не нужно:
слот-действие и пункт меню (`id` действия, плагин-владелец — запись, объявившая
дескриптор), клавиатурное действие, пункт контекстного меню и меню ручки, открытие и
закрытие поповеров `useLazyPopover`, навигация клавиатуры, серверное действие
`runServerAction` с итогом. Явный вызов нужен только жесту и своему контролу:

```ts
import { reportOutcome, sourceOf } from '@quarelle/core'

const id = table.reportAction({
  plugin: 'starRows', // id своей записи
  action: 'starAll',
  detail: () => ({ rows: count }), // функция — только при слушателе
  source: sourceOf(event), // 'pointer' | 'keyboard' | 'api' | 'auto'
})
reportOutcome(table, { plugin: 'starRows', action: 'save', cause: id }, promise)
```

Жест — пара `phase: 'start'` и `'end'` (протяжка, перетаскивание, сессия правки).
`reportOutcome` сообщает итог промиса отдельным действием `<action>Resolved` или
`<action>Rejected` с `cause`; без `cause` причина — последнее действие той же задачи.
Ключ причины — сам метод `reportAction`, поэтому копия таблицы, пришедшая плагину, её не
теряет. Колбэк, который глотает отказ (логирует и не пробрасывает), сообщает итог по
исходному промису, а не по своему. Строка перечня ADR 0125 обязательна для каждого
экспорта `/plugins` (AL8). У каждого сообщённого действия — запись в `actions` плагина, в том
числе у действия, о котором канал сообщает только итогом: `starAll` и `save` из примера. Итог берёт
подпись исходного действия, без записи — предупреждение `unknown action` (ADR 0182, AN8).

### Преобразования колонок: `columnTransforms`

Плагин, который меняет данные по колонке, объявляет это полем записи `columnTransforms`
(ADR 0204, §2): вид (`'sort'`, `'filter'`, `'group'` или свой), `of(table, columnId)` — что он
делает с колонкой сейчас (направление, место среди уровней) — и `clear(table, columnIds, source)`
— снятие тем же путём, что действие пользователя: `runServerAction` и сообщение в канал действий
с переданным источником. Ядро сворачивает записи включённых плагинов в опцию
`columnTransforms`; читают её `columnTransformsOf`, `transformsOfColumn` и
`clearColumnTransforms` (`core/columnTransforms.ts`). Так меню «Колонки» видит и снимает
сортировку, фильтр и группировку скрытой колонки, не импортируя их плагинов. Встроенные записи —
у `columnSorting`, `columnFiltering` и `rowGrouping`; модели без интерфейса записи не несут:
снятие — путь пользователя, а он у интерфейса.

### Согласование состояния: `reconcile`

Поле записи `reconcile(table, { enabled, hooks })` (ADR 0040, §2) ядро зовёт после
каждого рендера приложения (`useTableEffects`, layout-эффект без зависимостей) и после каждой
смены `table.store` — микрозадачей после записи, которая её сделала (ADR 0196): приложение
от смены среза не перерисовывается. Зовёт у **всех
присутствующих** записей — и у выключенных (SS16), и у «призраков» удалённых после
монтирования (SS19). Хуки у включённой записи живые (`table.getHooks()`), у выключенной —
из самой записи. Назначение — сверить с таблицей состояние, которое переживает
размонтирование компонентов: `cellEditing` так завершает сессию правки, когда строка
ушла из данных (`unavailable`, SS5), плагин выключили или `canEditCell` запретил ячейку
вне экрана (`revoke`, SS16). Поле зовётся на каждый рендер — без открытой сессии оно обязано
выходить сразу.

### Сессии действий

Правка, перетаскивание и ресайз — сессии с причиной завершения (ADR 0040):
`commit` зовёт колбэк успеха, остальное (`cancel`/`revoke`/`unavailable`) — колбэк
отмены плагина. Причина проходит через `core/cancelInteraction.ts`: у
перетаскивания — синхронно вокруг синтетического `Escape`, у ресайза — меткой на
событии конца протяжки. Хуки плагина запоминаются на начало сессии
(`holdSessionHooks`), чтобы отмена дошла и при выключенном посреди неё плагине
(SS13, SS16). `Head`/`Body`/`Footer` на время ресайза заморожены memo-компаратором,
поэтому исчезновение колонки посреди протяжки ловит `DataGrid`, а не ручка (SS15).

### Плагин модели и плагин интерфейса

Модель строк и управление ею — разные плагины ([ADR 0120](../decisions/0120-model-and-interface-plugins.md),
образец — дерево, [ADR 0119](../decisions/0119-tree-data-model.md)). Плагин модели
(`rowExpandingModel`) приносит фичи, модель строк, режим данных и сужение среза без
контролов; плагин интерфейса (`rowExpanding`) включает модель полем `model` в
`definePlugin` — фабрикой модели и списком аргументов, которые ей передаёт.

- **Раскрытие.** `expandIncludedModels` (`core/pluginModels.ts`) ставит включённую модель
  своей записью перед интерфейсом с пометкой `includedBy`; `foldEntries`,
  `buildGridFeatures` и `useCreateTable` видят уже раскрытый набор. Включённая явная модель в
  наборе главнее: её аргументы действуют, расхождение с аргументами интерфейса — dev-
  предупреждение (MP5). Выключенная явная модель рядом с включённым интерфейсом уступает
  модели интерфейса: модель включена, если включена хоть одна несущая её запись.
- **Опции модели** (`enableExpanding`…) выставляет только модель — порядок записей итог
  не меняет (MP4). Сужения срезов складываются от всех записей: `maxDepth` интерфейса
  ограничивает дерево и рядом с явной моделью.
- **Диагностика.** Включённая модель — часть записи интерфейса и в
  `getPluginDiagnostics()` не видна; явная — своей записью (MP16).
- **Срезы в аргументах.** Модель объявляет `slices: ['expanded']`: аргументы `<срез>`,
  `on<Срез>Change` и `initial<Срез>` (MP8, MP9). Срез с внешним значением (или со своим
  сужением) ведёт ядро, как суженный (`useEffectiveSlices`); без них срезом владеет
  TanStack, а ядро оборачивает его `makeStateUpdater`, чтобы колбэк получил новое
  значение. `initial<Срез>` уходит и в `initialState` TanStack: автосбросы TanStack и `reset*`
  возвращают к нему; выделение ячеек смена `data` не сбрасывает (ADR 0194, §6). Сброс среза ядра в
  `undefined` передаётся TanStack своим свойством — иначе v9 берёт прежнее из базового
  атома. В `state`/`handlers` ядра срезов плагинов нет (MP6–MP7).
- **Выключенная модель** сужает свой срез до пустого (фильтры, поиск, группировка, выбор
  строк), но пустой срез отдаёт тем же значением: новая ссылка сбросила бы страницу
  подпиской `resetPageOnReorder` (PG10).
- **Tree-shaking.** Интерфейс импортирует модель, модель интерфейс — никогда;
  `check:tree-shaking` разрешает плагину модули моделей по цепочке `entry.model`.

Выключенную модель показывает пустой срез — сужение `narrowExpandingOff`
(`shared/rowModels/expandedRowModel.ts`), сохранённое значение не меняется. Общий код модели и
интерфейса живёт вне их папок (IV3).

## Ответственность за компоновку

Библиотека предоставляет готовый интерфейс и независимые функциональные компоненты.
В автоматическом режиме раскладкой управляет грид. При ручной композиции приложение
задаёт структуру, расположение, отступы, видимость и адаптивность средствами JSX,
CSS или своей дизайн-системы. Библиотека отвечает за поведение, доступность
компонентов и их связь с таблицей. Приложение отвечает за доступность своей разметки
и собственных контролов.

Открывайте структурные компоненты для общего поведения, например управления
фокусом в Toolbar. Для размещения и переноса достаточно инструментов приложения.
Регистрация автоматического слота не определяет доступность готового компонента
([ADR 0442](../decisions/0442-panel-controls.md)).

## Слоты

**Слот** — это именованная точка вставки, рендерящаяся вокруг содержимого
ячейки/заголовка. «Корзины» (`useCreateSlots`):

`leftHeaderSlot`, `rightHeaderSlot`, `leftCellSlot`, `rightCellSlot`,
`actionRowSlot`, `cellSlot`, `toolbarSlot`, `statusBarSlot`, `bodyEndSlot`, `tableEndSlot`.

`toolbarSlot` — табличный слот верхнего тулбара (ADR 0035): компонент получает
`{ table }` (контекста колонки нет), кнопки группируются полем `group`; группы идут
по наименьшему `order`, между ними — разделитель. Команда приложения использует `Toolbar.Button` из core. Штатные команды используют внутренний адаптер роли `ToolbarButton` ([ADR 0467](../decisions/0467-toolbar-button-api.md)). Тулбар есть, пока есть хоть один активный
`toolbarSlot`; `enableToolbar: true` / `false` это переопределяет (ADR 0046, PB1–PB2). Место кнопки
встроенного плагина — аргумент `toolbar` его фабрики поверх `group`, `order`, `align` слота;
`toolbar: false` снимает слот (помощник `placeToolbarSlot`, `shared/toolbarPlacement.ts`, ADR 0205).
Кнопку «Настройки вида» рисует грид по факту ядра `viewSettingsSections` (ADR 0215): плагин вкладывает раздел полем
`viewSettingsSections` записи — короткое значение, уровни простого раздела или ленивую панель, — а место
кнопки задаёт опция ядра `viewSettingsToolbar`.

`statusBarSlot` — табличный слот нижней панели (ADR 0038): сведения о данных
(счётчики, пагинация), компонент получает `{ table }`. Поле `align` (`'start'` по
умолчанию или `'end'`) выбирает сторону, внутри стороны — порядок по `order`
(`resolveStatusBarSides`, `core/statusBar.ts`; SB4). Панель рисуется, пока есть хоть
один активный слот (SB1); `enableStatusBar: true` / `false` это переопределяет
(ADR 0046, PB3). Запись с `showsPanel: false` рисуется в панели, но сама её не
вызывает (`countPanelSlots`, `core/panels.ts`;
[ADR 0082](../decisions/0082-back-to-top.md), BT3): так стоит кнопка «наверх». Правило
границы: сверху (тулбар) — контролы, снизу — сведения и навигация по набору.

`bodyEndSlot` — строки сразу за последней строкой тела, вне модели и вне
виртуализатора строк ([ADR 0081](../decisions/0081-infinite-scroll.md)): компонент
получает `{ table, layout, leafColumns, virtualColumns, isVirtualColumns,
nextAriaRowIndex, renderSkeletonRows }`, чтобы его строки повторяли ширины, закрепление и
окно колонок тела. Так лента (`infiniteScroll`) рисует хвост скелет-строк функцией
`renderSkeletonRows` — грид она не импортирует ([ADR 0170](../decisions/0170-body-contribution-channel.md), §2).

`tableEndSlot` — строки в конце таблицы с тем же контекстом: до закреплённого футера и
после незакреплённого ([ADR 0118](../decisions/0118-column-footer.md), §3). Там лента
рисует строку ошибки с повтором. Контрол такой строки с атрибутом `data-kn-body-end`
получает фокус по `↓` с последней строки тела, а под незакреплённым футером — с футера;
над закреплённым футером в неё же ведёт `↑` с футера. Ядро читает и общие
опции плагина с лишними строками: `getTotalRowCount` (`aria-rowcount` больше `data`
или `-1`; итог источника строк серверной модели, `RowSource.total`, главнее неё —
опции плагинов сливаются, и последний перетёр бы его, ADR 0138; перезапись опции или
хуков чужим плагином ядро показывает предупреждением с ключом и `id` обоих, ADR 0140),
`getBodyBusy` (`aria-busy` таблицы по срезу плагина), `partialData`
(выгрузка подписывает «все строки» как загруженные), — не импортируя плагин.

`cellSlot` — особый канал: его компонент-владелец получает собственный рендер
ячейки пропсом `content` и решает, показать его как есть или заместить своим
(инлайн-редактор `cellEditing`). Это единственный канал, подавляющий `{render}`
ячейки; на несколько владельцев одного `cellSlot` ядро выдаёт дев-варн (ADR 0028,
DP16). Редактор `cellEditing` выбирается по колонке: `editor` колонки, её типа, аргумент
плагина, иначе встроенный по базовому типу; поле `editor` у типа объявляет сам плагин,
дополняя `DataTypeFields`, — ядро о редакторах не знает (ADR 0175).

Встроенные редакторы справочников получают состояние и команды из
[внутренних хуков cellEditing](../../libs/plugins/features/cell-editing/src/useLookupEditor.ts).
Они проверяют доступность вариантов для строки и преобразуют ключи в значения ячейки.
Серверные запросы выполняет общий с фильтром [загрузчик](../../libs/plugins/options/src/useLoadedOptions.ts).
Одиночный выбор сохраняется сразу. Выход без выбора отменяет правку.
При множественном выборе черновик сохраняет порядок и исходные объекты даже при смене
выдачи. Enter и выход подтверждают его, Escape отменяет. Явная очистка сразу записывает
`null` или `[]`. За фокус, клавиатуру и отображение списка отвечает
[представление](../../libs/plugins/features/cell-editing/src/OptionEditors.tsx).

Плагины объявляют слоты **декларативно** в записи (`PluginEntry.slots`);
`foldEntries` сворачивает слоты активных записей в `table.options.slots`. Императивный
`table.setRenderSlot(...)` от `commonFeature` остаётся как escape-hatch для
пользовательских плагинов.

```ts
// поле записи фичи
slots: [
  {
    id: 'myPlugin', // уникальный id — ключ дедупликации
    slot: 'rightHeaderSlot',
    order: 0, // число = индекс splice, 'last'/undefined = push
    component: MyButton, // либо `render: (ctx) => ReactNode`
  },
]
```

> Слоты рендерят **опаковый** JSX. Кнопки-действия встроенных плагинов (пиннинг/
> сортировка/группировка) на слотах больше **не** живут — они объявляются единым
> дескриптором `slotActions` (см. ниже «Действия слота»); на слотах остаются
> аффордансы (resize-грип `columnSizing`, ручка `columnDragging`) и произвольный
> пользовательский JSX.

Регистрация слота (`registerSlotInto`, `core/createSlots`) **дедуплицирует по `id`**:
если id уже существует в слоте, обновляет `visible/render/component` на месте, иначе
вставляет (по `order`) или пушит. Так что повторная регистрация безопасна и
идемпотентна ([ADR 0010](../decisions/0010-invert-core-plugins-registry.md), IV12).

```mermaid
flowchart LR
    subgraph reg["регистрация слотов (опаковый JSX)"]
        P2["sizing → rightHeaderSlot (resize-грип)"]
        P4["dragging → leftHeaderSlot (ручка)"]
        CUST["кастомный плагин → любой слот"]
    end
    STORE["table.options.slots<br/>(регистрация дедуплицирует по id)"]
    reg --> STORE
    STORE --> RS["RenderSlot маппит slot[] → компоненты<br/>внутри ячеек Head / Body"]
```

При рендере `HeadCell` / `BodyCell` вытягивают релевантный массив слота из
`table.getRenderSlots()` и передают его в `RenderSlot`, который рендерит каждый
зарегистрированный `component`/`render` с контекстом ячейки/заголовка.

### Собственная раскладка тулбара

По умолчанию грид собирает тулбар из подключённых плагинов. Чтобы изменить
состав и порядок, передайте свой компонент в `toolbar`. Он получает
`table` и полностью заменяет автоматическую раскладку. В примере подключены
`columnVisibility()`, `dataExport()` и `quickSearch()`. Настройки и экспорт идут
перед поиском.

```tsx
import { DataGrid, Toolbar, ViewSettingsButton } from '@quarelle/core'
import { ExportButton, QuickSearch } from '@quarelle/plugins'

function DirectoryToolbar() {
  return (
    <Toolbar>
      <Toolbar.Group>
        <ViewSettingsButton />
        <ExportButton />
      </Toolbar.Group>
      <Toolbar.Separator />
      <QuickSearch />
    </Toolbar>
  )
}

const grid = <DataGrid table={table} toolbar={DirectoryToolbar} />
```

Готовые компоненты получают настройки от подключённых плагинов. Даже с
`quickSearch({ toolbar: false })` можно разместить `<QuickSearch />` вручную.
Если плагин выключен, отсутствует или подключена только модель, например
`quickSearchModel()`, компонент ничего не выводит. `enableToolbar: false`
скрывает всю панель. Внутри `Toolbar` действует общая навигация стрелками.
В обычной разметке приложения действует стандартный порядок Tab.

Свои команды добавляйте через `Toolbar.Button`, поля через `Toolbar.Input`,
ссылки через `Toolbar.Link`. Если передаёте компонент через `render`, он должен
направлять полученные свойства и `ref` на фокусируемый элемент. Не оборачивайте
готовые кнопки плагинов ещё одной кнопкой.

| Владелец               | Именованные экспорты                        |
| ---------------------- | ------------------------------------------- |
| core, разделы настроек | `ViewSettingsButton`                        |
| `quickSearch()`        | `QuickSearch`                               |
| `dataExport()`         | `ExportButton`                              |
| `editHistory()`        | `UndoButton`, `RedoButton`, `HistoryButton` |
| `unsavedChanges()`     | `UnsavedChangesButton`                      |
| `failureLog()`         | `FailureLogButton`                          |

У истории `historyPanel: false` убирает кнопку из автоматической раскладки. Порядок JSX определяет
порядок навигации. Home и End в текстовом поле двигают каретку. Вне поля
они переводят фокус на первый или последний элемент. Если активный поиск
не выведен, добавьте `ViewSettingsButton`, чтобы запрос можно было сбросить.
См. [ADR 0441](../decisions/0441-toolbar-composition.md).

Параметр `viewSettingsToolbar: false` отключает автоматическую кнопку настроек.
При наличии разделов `<ViewSettingsButton />` можно разместить вручную.
Если вы отключили тулбар, команда «Скрыть колонку» останется в меню заголовка.
Предусмотрите способ вернуть скрытые колонки, например кнопку «Показать все колонки».

### Собственная нижняя панель

Передайте в `statusBar` компонент, который получает `table` и возвращает
любой JSX. Грид учитывает высоту панели, включая переносы. Ширину, расположение и
видимость элементов задаёт приложение. Без замены действует стандартная адаптивная
раскладка. `enableStatusBar: false` скрывает панель в обоих режимах.

Добавьте `rowSelection()` и `pagination()` к плагинам примера выше.
Первый счётчик обновляется при выборе строк. Второй появляется при активном поиске.
Параметры `selectedCount`, `filteredCount` и `loadedCount` нужны только для
автоматической сборки.

```tsx
import {
  FilteredRowsCount,
  Pagination,
  SelectedRowsCount,
} from '@quarelle/plugins'

function DirectoryStatus() {
  return (
    <div className={styles.status}>
      <SelectedRowsCount />
      <FilteredRowsCount />
      <Pagination />
    </div>
  )
}

const grid = (
  <DataGrid
    table={table}
    toolbar={DirectoryToolbar}
    statusBar={DirectoryStatus}
  />
)
```

| Плагин                                  | Экспорт из plugins                     |
| --------------------------------------- | -------------------------------------- |
| `rowSelection()`                        | `SelectedRowsCount`                    |
| `quickSearch()` или `columnFiltering()` | `FilteredRowsCount`                    |
| `infiniteScroll()`                      | `LoadedRowsCount`                      |
| `pagination()`                          | `Pagination`                           |
| `statusSummary()`                       | `StatusSummaryButton`                  |
| `backToTop()`                           | `BackToStartButton`, `BackToTopButton` |

При подключении обоих источников фильтрации достаточно одного `FilteredRowsCount`.
Готовые компоненты читают `pluginViews` текущего экземпляра. Доступность не зависит
от `getRenderSlots()`. Граница ошибки сохраняет идентификатор плагина-владельца.

## Вклад в тело грида

Слоты владеют содержимым ячейки; саму ячейку, строку тела и корень грида плагин меняет
вкладом — полем записи `body` (`withBody`, `core/bodyContributions.ts`,
[ADR 0170](../decisions/0170-body-contribution-channel.md), §3). Встроенным плагинам открыт
весь канал; автору — его часть, поле `body` у `definePlugin` (ниже, ADR 0173).

- **`cell`, `row`** — `select(state, context)` из состояния таблицы и `render(selected)` —
  атрибуты, переменные стиля и `tabIndex`. Выбор входит в единственную подписку цели и
  сравнивается по полям: ячейка перерисовывается, только когда изменился её вклад.
- **`root`** — атрибуты элемента таблицы по состоянию, хук `useRoot({ table,
getScrollElement })` (компонент на вкладчика) и события над телом: `mousedown`, `click`,
  `dblclick`, наведение на ячейку, `copy`, `contextmenu`. События вешает корень грида и
  отдаёт вкладчику со строкой и ячейкой события (`data-row-id`, `data-column-id`); своих
  обработчиков от плагинов у ячейки и строки нет.
- **`keys`** — `onKey` берёт клавишу навигации до хода активной ячейки (`true` — взял),
  `onActiveCellChange` узнаёт о её смене с клавиатуры; `shortcuts` — декларативные записи
  сводки сочетаний, даже если обработчик живёт в нативном событии `copy`/`paste`.
- **`window`** — данные строк окна: `compute` раз на смену строк, источника и превью броска,
  `row` — значение строки по индексу, `skeleton` — место скелет-строки в дереве. Строки и
  ячейки получают значения в `window`.
- **`head`** — только у встроенных: атрибуты, переменные стиля и слой перед содержимым ячейки
  заголовка по колонке (`headLayersOf`, ADR 0218); так `textWrap` переносит подпись и меряет её.
- **`cell.layer`** — слой перед содержимым ячейки и его атрибуты: в ячейке тела, при быстрой
  прокрутке и в ячейках скелета. `root.themeAttrs` — атрибуты корня темы.

**Срезы вклада** ([ADR 0195](../decisions/0195-node-subscriptions-by-declared-slices.md)): вклад в
ячейку и строку перечисляет полем `slices` ключи состояния, которые читает его выбор — прямо
или через методы строки и ячейки (`cell.getIsSelected()` читает `cellSelection`); узел цели
подписан только на них. Поле обязательное; свой срез плагина автора входит сам. Забытый срез
в dev даёт предупреждение с id вкладчика и ключом среза, в production цель на его смену не
перерисовывается.

**Вклад автора плагина** ([ADR 0173](../decisions/0173-body-channel-for-plugin-authors.md)) —
поле `body(opts)` у `definePlugin`: `cell` и `row` (выбор и вывод — атрибуты и переменные
стиля), `root` (атрибуты, события, `useRoot`) и `keys`. Окна, слоя, `tabIndex` и атрибутов
корня темы у автора нет. `authorBodyOf` превращает вклад в запись канала, и он идёт тем же
путём, что встроенный, с тремя отличиями:

- **Имена.** Атрибуты — только `data-<id>-*` (без учёта регистра: имена атрибутов HTML его не
  различают) и `aria-*`, переменные — `--<id>-*`; остальное пропускается с одним
  dev-предупреждением на ключ. Уже занятый атрибут автор не перезаписывает, атрибуты корня
  от автора лежат под атрибутами грида (`authorRootAttrsOf`).
- **Изоляция.** Исключение в выборе, выводе, событии или клавише выключает вклад плагина на
  таблицу и даёт ему `status: 'error'`; хук корня автора рисуется в границе ошибок.
- **Dev-замер.** Выбор, отдающий новый объект при том же состоянии, и средний вызов дороже
  0,05 мс — предупреждение в dev; в production выбор не обёрнут.

Вклады собираются от активных записей; так устроены выделение ячеек (`cellSelectionModel` —
состояние ячейки, `cellSelection` — мышь, копирование, автопрокрутка и клавиши),
`aria-selected` строк `rowSelectionModel`, линии дерева `treeLines` и контекстное меню
`contextMenu`. Меню действий плагин собирает так же, как грид: модель пунктов и разделов —
`core/headerActions`, вид — `shared/actionMenu/controls/MenuItems` и `ui/Popup/MenuSections`.

## Служебные колонки

Для начального состояния импортируйте стабильные идентификаторы из `@quarelle/plugins`.
При переходе с монолита и ранних версий раздельной поставки обновите имена
([ADR 0444](../decisions/0444-service-column-exports.md)). Сохранённые строки ID остаются прежними.

| Владелец     | Прежний экспорт       | Экспорт plugins         |
| ------------ | --------------------- | ----------------------- |
| rowSelection | COLUMN_SELECTION_ID   | ROW_SELECTION_COLUMN_ID |
| rowExpanding | COLUMN_EXPANDING_ID   | ROW_EXPANDING_COLUMN_ID |
| rowDragging  | COLUMN_DRAGGING_ID    | ROW_DRAGGING_COLUMN_ID  |
| rowActions   | ROW_ACTIONS_COLUMN_ID | ROW_ACTIONS_COLUMN_ID   |

Метод `getIsActionsColumn()` удалён ([ADR 0445](../decisions/0445-service-column-info.md)).
Для обычной колонки `column.getServiceColumn()` возвращает `undefined`, для служебной —
объект типа `ServiceColumnInfo` из `@quarelle/core`. Для булевой проверки используйте
`column.getServiceColumn() !== undefined`. Для проверки владельца используйте `column.getServiceColumn()?.pluginId`.
Совпадение префикса ID приложения не означает принадлежности плагину.

Автор плагина задаёт собственный уникальный ID вместо вызова `getActionColumnId`.
Для колонки с кнопкой укажите `controlSized: true` и опустите `size`.
При стандартной теме ядро подставит 36 px вместо прежнего импорта `COLUMN_ACTIONS_SIZE`.
Явный размер в этой теме сохраняется. При изменении размера кнопки в теме
грид пересчитывает ширину по кнопке. Для постоянной ширины задайте `size`
без `controlSized`.

## Свой рендер ячейки/заголовка колонки

По умолчанию содержимое рендерится нативным `FlexRender` от `columnDef.cell` /
`columnDef.header`. Чтобы владеть всей колонкой, задайте `cell` / `header`
**компонентом напрямую** в определении (служебной) колонки — так делают встроенные
служебные колонки (чекбокс выбора, expander):

```ts
const leafColumn = {
  id: ROW_SELECTION_COLUMN_ID,
  header: HeadSelectionComponent,
  cell: RowSelectionComponent,
}
```

**Показ по условию.** Служебная колонка в `definePlugin` может объявить
`presence(table, context, opts)` — когда она нужна; без поля колонка видна всегда.
Условие смотрит только на исходные строки (`getCoreRowModel`), аргументы фабрики и
свёртку набора (`context.options`, `context.slotActions`), но не на вид. Ложное
условие скрывает колонку сужением среза `columnVisibility` в эффективном состоянии —
идентичность `columns` не меняется. Плагин с условием даёт приложению опцию
`column: 'auto' | 'always'` ([ADR 0050](../decisions/0050-service-column-presence.md)).

Дополнительно `BodyCell` / `HeadCell` уважают **приоритетный** override
`cell.renderComponent` (escape-hatch — если фиче нужно подменить рендерер на уровне
инстанса ячейки через `assignCellPrototype` / `init*InstanceData`).

## Действие рядом со значением ячейки

Для кнопки перед значением используйте `leftCellSlot`, после значения — `rightCellSlot`.
Порядок компонентов на одной стороне задаёт `order`. Обёртка `CellAction` управляет
видимостью кнопки. По умолчанию она появляется при наведении на ячейку или
клавиатурном фокусе внутри неё. С `revealOnHover={false}` кнопка видна постоянно.

```tsx
import { CellAction, definePlugin } from '@quarelle/core'

declare function openDetails(id: string): void

const details = definePlugin()({
  id: 'details',
  slots: [
    {
      id: 'openDetails',
      slot: 'rightCellSlot',
      component: ({ row }) => (
        <CellAction>
          <button type="button" onClick={() => openDetails(row.id)}>
            Подробнее
          </button>
        </CellAction>
      ),
    },
  ],
})
```

При миграции перенесите боковые действия ячейки из `slotActions` в `slots`,
сохранив `slot`, `id` и `order`. Перенесите обработчик и доступное имя на кнопку.
Если действие неприменимо, верните `null` из `component`. Для индикации результата
на ячейке используйте `table.runCellAction`. Команды заголовка и строки
остаются в `slotActions` ([ADR 0440](../decisions/0440-cell-action-composition.md)).

### Ожидание и ошибки действия ячейки

Передавайте функцию запуска, чтобы грид мог выдать ей новый сигнал на каждую попытку.
Вместо `trackCellAction(target, save(), options)` вызывайте `runCellAction(target, run, options)`.
Для настроек импортируйте `RunCellActionOptions` из `@quarelle/core`.

```ts
const id = JSON.stringify([row.id, column.id])

function save() {
  return table.runCellAction(
    { cell: [row.id, column.id] },
    async ({ signal }) => {
      const response = await fetch(url, { method: 'PUT', body, signal })
      if (!response.ok) throw new Error(response.statusText)
    },
    { id, retry: true },
  )
}

function cancel() {
  table.cancelPending({ kind: 'cellAction', id })
}
```

Без `id` в фильтре отменяются все пользовательские действия ячеек.
При отмене и размонтировании таблицы грид снимает ожидание, прерывает сигнал
и отклоняет промис запуска с `AbortError`. При использовании `await` обработайте
это исключение отдельно от ошибки сохранения. Отмена не создаёт запись об ошибке
и не откатывает уже выполненную запись на сервере.

Включайте `retry: true` только для безопасного повтора всего обработчика.
Для своего сценария передайте функцию `retry`. По умолчанию кнопки повтора нет.
Новый запуск вытесняет результат предыдущего по каждой совпадающей цели,
без автоматической отмены запроса. См. [ADR 0447](../decisions/0447-run-cell-action.md).

Хук `useCellPending(table, rowId, columnId)` возвращает значение `indicator`.
При `'cell'` индикатор рисует ячейка, при `'control'` его рисует контрол приложения.
Без ожидания хук возвращает `undefined`. При миграции замените проверки `'wave'`
на `'cell'`, а `'busy'` на `'control'`.

Хук `useCellFailure(table, rowId, columnId)` находит ошибку по координатам.
Ключ, который вернул `table.reportFailure(report)`, нужен для явного снятия через
`table.resolveFailure(key)`. Следующая ошибка той же ячейки заменяет предыдущую.
Успех снимает ошибку и для обычного значения, и для промиса.
См. [ADR 0446](../decisions/0446-cell-action-results.md).

## Действия слота (дескриптор) и кебаб-меню

Кнопки-действия (пиннинг, сортировка, группировка, действия строки) объявляются не
опаковым слот-компонентом, а **единым дескриптором `SlotAction`** — данными (ADR
0024). Плагин кладёт их в `RegistryEntry.slotActions`; ядро сворачивает реактивно
(как `slots`, маршрутизируя по `slot`) в `table.options.slotActions` и **само решает
подачу**: инлайн иконка-кнопка или строка раскрывающегося кебаб-меню.

```ts
export const pinHeaderAction: HeaderAction = {
  id: 'columnPinning',
  slot: 'rightHeaderSlot',
  order: 0,
  visible: ({ column }) => column.getCanPin(), // применимость (и участие в пороге)
  icon: () => <PinActionIcon />, // компонент читает useIconOverrides().pin и по умолчанию рисует Pin
  label: labels => columnPinningLabels(labels).pin, // подпись своего действия в справочнике
  action: ctx => (isPinned(ctx) ? 'unpin' : 'pin'), // состояние — другое действие справочника
  active: isPinned, // подсветка инлайн + галочка в меню
  onSelect: togglePin,
}
```

> `visible(ctx)` решает, есть ли действие. По умолчанию кнопка появляется при наведении
> или клавиатурном фокусе в своей области. `revealOnHover: false` показывает её постоянно
> без отметки активности. Активность, черновик, ожидание и открытая панель удерживают
> кнопку видимой. Правила переноса в меню сохраняются. Вместо `shown: () => true`
> используйте `revealOnHover: false`. Прежний предикат учитывается, пока новый параметр
> не задан. См. [ADR 0439](../decisions/0439-action-reveal.md).
>
> Подпись пункта — действие справочника (ADR 0182, §4): `label(labels)` без контекста
> объявляет действие `<владелец>/<id>`, `action(ctx)` выбирает действие по состоянию, его
> подписи — в `actions` записи плагина. Меню, журнал отказов, объявления и канал действий
> называют операцию одной подписью.
>
> Поля `visible`/`active`/`action` — чистые функции контекста; их реактивность
> обеспечивает сам компонент действия, подписываясь на нужный срез через
> `useSlice`/`useTableState`. Прежнее поле `subscribe` (ключи Pub-Sub) в v9 убрано.

Дженерик по контексту: `HeaderAction = SlotAction<HeaderComponentProps>` (шапка),
`RowAction = SlotAction<CellComponentProps, 'actionRowSlot'>` (строка). Один движок
(`resolveActionLayout`) и рендереры (`ActionButton`, `ActionMenu`, `ActionsZone`)
обслуживают оба; `ActionsZone` встроена в `HeadCell` (слоты шапки) и `BodyCell`
(колонка действий строки).

Типы слота ActionMenus определяет [контракт грида](../../libs/grid/engine/src/actions/headerActions/menuViewContract.ts). Плагин поставляет основное и встроенное меню через один ленивый вход. Форма уровня MenuSections принадлежит UI Kit ([ADR 0429](../decisions/0429-menu-import-direction.md)).

По [ADR 0382](../decisions/0382-optional-action-menus.md) собственные команды с
`submenu`, `inlineAsMenu` и собственная конфигурация `actionMenu` требуют
представления меню. Добавьте `actionMenus()` из `@quarelle/plugins`
в исходный массив плагинов той же таблицы. Это правило одинаково для объекта
`TablePlugin` и результата `definePlugin`. Плагин не меняет расположение команд.
У обычных кнопок, самостоятельных панелей и контекстного меню свои пути рендера.
Встроенные плагины, которым нужно меню, подключают его автоматически.
Для собственных команд лучше объявить зависимость явно, чтобы выключение
закрепления колонок или группировки действий не отключало их меню.

Схлопывание включает **плагин-меню** (`headerActionMenu` / `rowActionMenu`): он
объявляет `RegistryEntry.actionMenu` (`{ slots, mode, threshold }`), ядро сворачивает
декларации в карту `table.options.actionMenu` по слотам. При достижении порога
сворачиваемые действия уходят в кебаб, `mode: 'always'` уводит все (AM10, AM15); ширина
колонки уводит не поместившиеся. Включённые (`active`) уходят последними: при пороге они
остаются в ряду, пока помещаются, по ширине — уходят после невключённых; в ряду порядок
`order` ([ADR 0156](../decisions/0156-active-actions-stay-in-row.md)). Набор включённых для
раскладки удерживается, пока заголовок тронут — указатель над ним, клавиатурный фокус
внутри или открыт его поповер (`grid/headerActions/useHeldActive`). Опаковые слот-компоненты не схлопываются
(всегда инлайн), но учитываются в пороге; аффорданс с `countsAsHeaderAction: false`
(resize-грип) — не учитывается (AM14). `menuItems` разворачивает одно действие в несколько
пунктов меню (сортировка → asc/desc/сброс), `count` — число в бабле включённой
инлайн-кнопки вместо точки (номер приоритета, [ADR 0129](../decisions/0129-button-active-state.md)). `placement: 'menu'` — действие только для кебаба («Скрыть
колонку», ADR 0035): инлайн не рисуется, но само по себе показывает кебаб, и этот
кебаб считается в пороге одной кнопкой (AM22); без плагина-меню у такого действия нет
поверхности (AM23). `panel(ctx, { close, initialFocusRef })` — **действие с панелью**
(фильтр колонки, [ADR 0045](../decisions/0045-filtering.md)): инлайн-кнопка и пункт
кебаба открывают поповер с этим содержимым (у кебаба — у его кнопки), `onSelect` не
вызывается; фокус при открытии — на `initialFocusRef`, при закрытии — на открывшую
кнопку.

### Асинхронные действия

Пункты меню бывают асинхронными ([ADR 0078](../decisions/0078-async-menu-actions.md)):

- **`disabled(ctx, signal)` может вернуть промис** — проверка доступности на сервере.
  Её запускает сессия меню: при наведении и фокусе на кебабе (или при открытии, если
  сессии ещё нет), до закрытия; закрытие прерывает `signal`. Пока проверка идёт, пункт
  заблокирован с бликом по контуру. Ядро зовёт `disabled` и в рендере — для синхронных
  значений; дескриптор, однажды вернувший промис, рендер больше не вызывает. У
  инлайн-кнопки асинхронный `disabled` не поддержан — кнопка заблокирована, dev-warn.
  `visible` остаётся синхронным.
- **Причина блокировки** — ответ `disabled`: `{ kind: 'done' | 'forbidden', reason? }`
  (`true` — запрещено). Значок у правого края: галочка «уже сделано», замок
  «запрещено» с текстом (без текста пункт только гаснет); отклонённый промис — проверка не удалась: иконка ошибки, пункт доступен,
  нажатие проверяет заново. `reason` — в тултипе и `aria-describedby`.
- **`onSelect` может вернуть промис** — долгое действие. Ожидание и отказ живут в
  always-on срезе `actionStatus` (`actionStatusFeature`) по ключу «цель + действие»
  (`actionTarget`: колонка заголовка или ячейка строки) и переживают виртуализацию.
  Методы таблицы регистрирует `actionStatusFeature`. Меню и ячейки читают и меняют
  общий срез через `actionStatusSlice` без импорта модуля регистрации.
  Ни кебаб, ни инлайн-кнопка ожидания и отказа не показывают
  ([ADR 0177](../decisions/0177-pending-and-failure-on-the-object.md), §1): ожидание — волна
  на цели (`target`, без него — объект слота: строка или колонка), отказ — вспышка
  `reverted` на ней, объявление и запись реестра отказов. Имя и тултип кебаба перечисляют
  ждущие и упавшие действия. В пункте отказ — иконка `actionFailed` с полным текстом в
  тултипе (`errorMessage`, иначе текст ошибки).
- **Отмена** ([ADR 0153](../decisions/0153-cancel-long-operations.md)) — `onSelect`
  получает `{ signal }`. Ждущий пункт доступен: подпись «Отменить: ‹имя›» со спиннером,
  выбор отменяет. У инлайн-кнопки и кебаба «стопа» нет (ADR 0177, §2): ждущее действие
  строки или колонки отменяет пункт «Отменить: ‹имя›» кебаба и контекстного меню её
  ячеек. Отмена тихая: ни
  отметки отказа, ни вспышки; ответ после отмены игнорируется. Мини-меню инлайн-кнопки
  (`ActionInlineMenu`) отменяет так же, как кебаб, — отдельной проверки этого пути нет
  (см. [roadmap](../roadmap.md#известные-проблемы)).

Пункты кебаба, мини-меню и контекстного меню рисует один компонент
`ActionMenuItems`; запуск выбора — `runMenuAction`.

### Вложенные разделы

`submenu(ctx, labels) → { title, items }` превращает пункт в раздел
([ADR 0079](../decisions/0079-nested-menu-sections.md)): шеврон и необязательное
значение `hint`, вход — смена содержимого в том же окне сдвигом с подстройкой размера.
`items` — те же `MenuAction` (раздел может содержать раздел) или промис: раздел
открывается сразу со скелетом, загрузка начинается при наведении на пункт, отказ —
строка повтора. Стек уровней — путь по `id` (`resolveMenuLevel`), хранит его меню
(`useMenuSections`); уходящий уровень — снимок разметки без ролей, чтобы Base UI не
вёл по нему стрелки. Ожидание и отказ пунктов разделов кебаб собирает по цели.
`closeOnSelect: false` — у раздела (умолчание для его пунктов) или у пункта (переопределяет):
выбор не закрывает меню, состояние пункта обновляется на месте, асинхронное действие
видно лоадером в пункте; пункт с `active` становится флажком (`menuitemcheckbox`).

## Подсветка строк, ячеек и колонок

Плагин и приложение выделяют цель через `table.highlight(target, options)`
([ADR 0080](../decisions/0080-highlight-api.md)): `{ row }`, `{ cell: [rowId,
columnId] }` или `{ column }`. Вызов возвращает `{ clear() }`; `duration` гасит
подсветку по времени, `until` — по завершении промиса (подтверждение удаления,
сохранение), `key` объединяет подсветки в группу для `table.clearHighlights(key)`.
Под API — ядровый срез `highlights` (фича `highlightFeature`, всегда включена): цель
хранится по id и переживает виртуализацию, сортировку, фильтр и страницу, а строка,
ушедшая из `data`, и колонка, ушедшая из `columns`, теряют подсветку. Строка читает
свою подсветку в `useRowStateSubscription`, ячейка — свою и колонки в подписке формы
колонок: подсветка одной цели перерисовывает только её. `label` объявляется через
`table.announce` и висит `aria-description` цели — цвет не единственный сигнал.

## Вспышка итога на цели

Итог своего асинхронного действия плагин и приложение показывают на цели через
`table.flashOutcome(target, outcome)` ([ADR 0134](../decisions/0134-outcome-flash.md)):
цель — та же форма, что у подсветки, или массив целей; итог — `arrived` (здесь
появилось), `accepted` (сервер принял запись) или `reverted` (вернули прежнее). Вспышка
держится по токенам темы и гаснет сама, у всех итогов одинаково; `reverted` зовут в том
же обработчике, что и вспышку ошибки кнопки-инициатора (ADR 0127), — они начинаются вместе. Под API —
ядровый срез `flashes` (фича `flashFeature`, всегда включена), отдельный от
`highlights`: подсветку приложения вспышка не трогает. Цель хранится по id и переживает
виртуализацию и страницу; строка вне `data` и колонка вне `columns` теряют вспышку. Один
таймер на таблицу переводит вспышку в угасание и снимает её. Вспышка ничего не объявляет:
итог объявляет носитель.

Смену значения извне отмечает плагин `valueChangeFlash`
([ADR 0221](../decisions/0221-value-change-flash.md)) итогами `changed`, `up` и `down` того же API.
Сторож значения — поле `watch` вклада ячейки в тело: ячейка держит прежнее значение в ref и после
коммита со сменой значения зовёт вкладчика с новым и прежним; вспышки коммита пишутся одной
записью на итог в следующем кадре. Цена — по окну, а не по данным; корень грида на срез вспышек
не подписан. Если обновление переместило строку в видимую область, плагин сверяет значения по id в прежней и новой моделях и подсвечивает изменённые ячейки по настройке колонки (VC25–VC26). Движение показывает смену места строки; стрелка в ячейке показывает направление изменения значения. Обычная прокрутка эту проверку не запускает. Пересортировка внутри окна сохраняет их по id ячейки
(ADR 0221, §5, VC5, VC10–VC11). Запись человека не вспыхивает: плагин правки отмечает ячейки записи в `shared/ownWrites`
перед вызовом `onCellEdit` или `onCommitEdits`, отметка гасит ближайшую смену ячейки, пока ждёт
ответ и `OWN_WRITE_GRACE` после него.

## Запись в ячейки

Вставка, вырезание, очистка, массовая правка и `table.writeCells` — одна операция записи
([ADR 0219](../decisions/0219-paste-fill-and-bulk-edit.md)). Ядро держит только форму операции и
место исполнителя (`core/cellWrites`): список `CellWrite` — текст для разбора или значение — и
источник (`paste`, `cut`, `clear`, `bulk`, `api`, `undo`…). Триггеры живут в выделении, запись —
в правке, а плагин не импортирует другой плагин (ADR 0163), поэтому они встречаются в ядре.

- **Исполнитель — `cellEditing`** (`plugins/cellEditing/writeCells.ts`). Кладёт себя в опции
  таблицы (`cellWriter`), выключенный плагин — нет. Пропускает служебные колонки, колонки без
  доступа к значению, строки-группы, удалённые строки, ячейки в правке и ждущие сохранения и
  запрещённые `canEditCell`; текст разбирает `parseEditText` — тем же разбором, что поле правки;
  значение проверяет `validate`. Не разобранное и не прошедшее проверку — отказ на объекте с
  причиной и текстом (`reportFailures` — одной записью в срез). Годное — один пакет: при
  `saveMode: 'manual'` черновики `cellValue` одной записью в срез (`writeDrafts`), иначе
  `onCommitEdits` с `id` и `source` (`commitCellPackage`), без него — `onCellEdit` по ячейке.
  Подготовка идёт кусками с уступкой главного потока (`timeSlicer`). Числовой текст
  использует общий кэш форматтеров. Публикация и снятие ожидания большого пакета
  могут попасть в одну длинную задачу ([замер ADR 0223](../decisions/0223-write-limits.md#замер)).
- **Пакет в ожидании** — одна запись, сколько бы ячеек в нём ни было (ADR 0219, §10): в срезе
  правки `packages[id]` со словарём ячеек для `cellEditingViewOf`. Блокировка ячеек
  (`isCellPending`) и возможность отмены действуют сразу через реестр отмены. Вид ожидания
  публикуется в микрозадаче, если пакет ещё ждёт (ADR 0223, LM12).
  В срезе `actionStatus` — запись ожидания с полем `cells` (словарь «ячейка → волна»,
  `cellPendingOf` проверяет его по ключу), в реестре отмены — операция с тем же словарём в `ids`.
  Ячейки показывают новые значения с волной, отмена прерывает `signal` и снимает пакет. Отказ
  части — треугольники на ячейках (срез `submitted`); отклонённый промис — одна запись
  `actionStatus` с признаком `table` и `retry`: плашка отказа таблицы, без отметок на ячейках.
  Вспышка итога — у пакета до `OUTCOME_FLASH_LIMIT` (1000) ячеек.
- **Реестр отказов** (`core/failures`, [ADR 0177](../decisions/0177-pending-and-failure-on-the-object.md),
  [ADR 0227](../decisions/0227-apply-outcome.md), §3). Запись — одно нерешённое отказанное
  действие; отказы одного ответа пишутся одной записью в срез (`reportFailures(table, reports,
resolve?)`), `onFailure` зовётся на каждый. `discard` значит «за записью стоит несохранённая
  правка»: журнал показывает у такой записи «Сбросить правку», у записи без поля — «Закрыть»;
  то, что источник рисует рядом с записью без правки (плашку отказа серверного действия, итог
  применения), снимает подписка `whenFailureGone`. `batch` — одно применение или одна операция
  записи: отказы с одним `batch`, причиной и видом цели журнал собирает в группу (AO21 — и у
  операций записи). `bulk` —
  групповые действия источника: журнал зовёт `retry`/`discard` первой записи один раз с ключами
  всех записей того же `owner`. В серверной модели строк сверка по данным (`pruneFailures`) не
  снимает отказ строки, которой нет в кэше. Итог «Применить» (`cellEditing`, срез `applied`) —
  уведомление таблицы (`showTableNotice`, [rendering.md](rendering.md#состояния-загрузки)).
- **Триггеры — `cellSelection`.** Событие `paste` и `cut` над телом — вклад в тело (`events.paste`,
  `events.cut`), поле правки они не трогают; Delete и Backspace — канал клавиш навигации; пункты
  «Вставить», «Вырезать», «Очистить» контекстного меню. Буфер раскладывается по видимому списку
  строк и колонкам выделения (`plugins/cellSelection/paste.ts`): повтор, обрезка за краем,
  пропуск групп и удалённых строк. Протяжка маркера в режиме `'fill'`, Ctrl+D и Ctrl+R и пункты
  «Заполнить вниз» и «Заполнить вправо» — `plugins/cellSelection/fill.ts`: значения исходных
  ячеек по правилам ряда `shared/fillSeries.ts` уходят в канал записью `value`. Ctrl+Enter в поле
  правки — у исполнителя (`plugins/cellEditing/bulkEdit.ts`): обёртка редактора ловит клавишу в
  фазе захвата, раньше Enter самого редактора, и пишет набранное во весь активный диапазон.
- **Серверная модель строк.** Цели в незагруженных строках (`plugins/cellSelection/targetRows.ts`,
  `withTargetRows`): предел `cellSelectionMaxCopyRows`, ожидание с отменой, догрузка `loadRange`
  мимо кэша окна, затем запись; смена выделения до записи — отмена с объявлением. Догруженных
  строк по id в источнике нет — триггер передаёт их исполнителю внутренним полем `rows` канала
  записи.

## История правок

Если клиентское приложение меняет `data` при сохранении undo или redo, выделение
следует новому порядку строк. В React 18 перед расчётом выделения история уступает задачу
для коммита приложения ([ADR 0222](../decisions/0222-undo-redo.md), UD45).

Подготовка шага разрешает строки и колонки по идентификаторам один раз на шаг. При
`conflict: 'skip'` черновик имеет приоритет над значением загруженной строки, а эхо записи
проверяется при расхождении. Для отдельно догруженных строк используется значение ответа.

Отмена и повтор ([ADR 0222](../decisions/0222-undo-redo.md)) — плагин `editHistory`. Отменить
отправленный запрос нельзя, поэтому отмена — компенсирующая запись тем же каналом записи с
источником `'undo'`, повтор — `'redo'`.

- **Итог записи — канал ядра.** `cellEditing` сообщает `notifyCellsWritten` об итоге каждой
  операции: пакета `onCommitEdits`, ячеек по одной через `onCellEdit`, правки в редакторе
  (`'edit'`) и черновиков режима «Применить» (`draft`, сразу). В сообщении — сохранённые ячейки
  «было → стало» в типе колонки и отклонённые; «стоп» — `cancelled`. Исполнитель записи отдаёт
  ещё показанное значение ячейки (`valueOf`: черновик или данные) — им история проверяет
  конфликт.
- **Стек вне store** (`plugins/editHistory/history.ts`) — по `table.store`; срез `plugin:editHistory`
  — только счётчики (размер, позиция, идёт ли шаг): размер состояния не растёт с правками (LK13).
- **Очередь.** Шаг ждёт конца ждущих сохранений (`hasPending` вида `cellEdit`) и прежних шагов.
  Своя запись шага не даёт новой записи: её итог получает ожидание шага.
- **Конфликт** — сравнение по типу колонки (`shared/cellValues.ts`, общее со вспышкой ADR 0221);
  «эхо» последней сохранённой записи не конфликт: приложение принимает `data` позже, чем грид
  узнаёт об успехе.
- **Строки и перенос** (§13). Строки до сохранения (`addRow`, `removeRow`) сообщают запись
  `rows`; отмена и повтор идут исполнителем записи `writeRows` — черновиками, без сервера: после
  «Применить» отмена удаления кладёт черновик вставки с прежним id, значениями и местом.
  Перенос сообщает запись `move` с местом до и после (родитель и место среди сестёр); шаг
  переносит строку исполнителем `rowMover` плагина `rowDragging` и ждёт промиса `onRowDragEnd`.
  Строка не на прежнем месте — пропуск с объявлением; «эхо» последнего переноса — не конфликт.
- **Серверная модель.** Запись помнит место строки в списке; ушедшую из кэша строку шаг
  догружает `loadRange` по этому месту и проверяет id; ожидание — плашка серверного действия
  (виды `'undo'`, `'redo'`), отказ блока — плашка с повтором.
- **Буфер.** При синхронном копировании вместе с текстом и HTML грид записывает
  `application/vnd.quarelle.grid+json`. Вставка проверяет этот формат, затем прежний
  `application/x-tessera`, затем текст ([ADR 0436](../decisions/0436-grid-clipboard-type.md)).
  Хук приложения `parseClipboard(clipboard, { signal, confirm })` имеет приоритет. Его ожидание —
  `serverAction.loadingRows` вида `paste` и плашка ожидания с отменой, `confirm()` ставит в эту
  запись вопрос (`confirm: { accept, value, count }`), и плашка ожидания становится вопросом.
- **Пульт несохранённого и история** (ADR 0222, §14). Виды черновиков `cellEditing` при
  сбрасывании сообщают каналу итогов записи (`discardNotes.ts`): сбрасывания одной задачи — одна
  запись источника `'discard'` с ячейками и строками, её отмена возвращает черновики. «Применить»
  сообщает итог `'apply'` с числом сохранённого — история ставит разделитель, а не запись. Пометку
  неприменённого попап считает по текущим черновикам и подписан на их срез.
- **Пределы записи** ([ADR 0223](../decisions/0223-write-limits.md)). Опция ядра `writeLimits`
  (`core/cellWrites`) — ячеек одной операции: исполнитель записи `cellEditing` считает ячейки после
  разбора и пропусков (в режиме «Применить» — черновики после записи) и свыше `confirm` ставит вопрос
  вида `'write'` в ту же запись `loadingRows` (`confirm.limit`), свыше `max` — отказ `failed` вида
  `'write'` без повтора. Запись из кода и шаги истории не спрашивают — только отказ; отчёт записи —
  `limited` или `declined`. Объём истории — аргумент `editHistory({ maxCells })`.

## Серверные действия

Сортировка, фильтры, поиск и страница серверного режима задают один запрос данных
([ADR 0116](../decisions/0116-async-server-actions.md)). Плагины `columnSorting`,
`columnFiltering`, `quickSearch` и `pagination` меняют срез и зовут свой колбэк через
`runServerAction` (`core/serverActions`, модуль вне папок плагинов — IV3); в клиентском
режиме он только применяет срез и зовёт колбэк.

- **Контракт колбэка.** Последний аргумент — `{ signal }`, результат — `void` или
  промис. Следующее серверное действие и размонтирование (`abortServerActions` в
  `useTableEffects`) прерывают `signal`, итог прерванного вызова игнорируется.
- **Ожидание и отказ** — ядровый срез `serverAction` (фича `serverActionFeature`,
  всегда включена): `pending` и `failed` с причиной `{ control, columns, menu }` и
  `retry`. Причина подписана `useServerActionMarks` только на то, касается ли срез её
  самой; свет ожидания — `aria-busy` и `data-pending`, а не `pending` кнопки: нажатия
  во время ожидания разрешены.
- **Откат.** Сортировка и страница до первого действия цепочки ожидания — цель отката
  (`setSorting` / `setPagination`, колбэки действий не зовутся). `revertOnReject: false`
  у `columnSorting` и `pagination` оставляет новое состояние: плагин объявляет политику
  своего среза в `setup` через `declareRevertOnReject`, ядро читает её при откате
  ([ADR 0167](../decisions/0167-plugin-options-in-types.md), §3). Текст поиска и значения
  фильтра не откатываются.
- **Повтор** из плашки возвращает сортировку и страницу отказавшей попытки и зовёт тот
  же колбэк с теми же аргументами.
- **Фильтр колонки** в серверном режиме отправляет условие кнопкой «Применить» и Enter
  ([ADR 0154](../decisions/0154-server-filter-apply-and-draft.md)); набранное хранит
  черновик колонки (`columnFiltering/filterDraft`) до применения, «Сбросить» или смены
  фильтра снаружи.
- **Отмена** ([ADR 0153](../decisions/0153-cancel-long-operations.md)): для серверного действия дольше
  `--qrl-comp-cancel-hint-delay` — плашка `PendingActionBanner` с кнопкой «Отменить»;
  Escape в теле и в поле поиска. Отмена прерывает `signal` и откатывает срезы, как отказ,
  но тихо: без красного света и плашки отказа; живая область объявляет отмену
  (`markLoadCancelled`). Пункты меню, серверные действия, выгрузка, ленивые дети и
  копирование в SSRM, пакет записи в ячейки и ожидание хука вставки регистрируют отмену в общем
  реестре `core/cancellation`; приложение отменяет их `table.cancelPending(filter?)`. Операция
  может отзываться на несколько id (`ids`): пакет записи находится по любой своей ячейке, и
  пункт «Отменить сохранение» ячейки отменяет весь пакет. У пункта меню с целью `'table'`
  плашки нет — он отменяется только из меню (см.
  [roadmap](../roadmap.md#известные-проблемы)).

- **Каждый встроенный плагин объявляет `diagnose`** ([ADR 0036](../decisions/0036-plugin-contract-diagnostics-and-a11y.md)):
  функция причины инертности (или `neverInert`, если инертным он не бывает). Ядро
  предупреждает о статических причинах при монтировании; причины, зависящие от
  состояния, гейт `getCan*` предупреждает сам через `warnPluginInert` — из той же
  функции, что и `diagnose`. Новый плагин добавляется в карту axe-прогона
  `visual/plugin-a11y.test.tsx` (PQ4), иначе тест падает.

- **Действие-кнопка (пиннинг/сортировка/…), которое может уехать в кебаб-меню** →
  объявите `slotActions: [SlotAction]` в записи реестра (данными), не опаковый
  компонент.
- **Рендерить произвольный JSX в каждой строке/ячейке/заголовке** → объявите слот
  декларативно (`entry.slots`) или императивно `table.setRenderSlot`; такой компонент
  кебаб не схлопывает.
- **Владеть ячейкой/заголовком всего столбца** → задайте `cell`/`header` компонентом
  в определении колонки (или приоритетный `cell.renderComponent`), защитив по id
  столбца.
- **Добавить кастомное состояние таблицы** → `getInitialState` фичи + declaration
  merging через `TableState_FeatureMap`.
- **Добавить кастомные методы/опции** → `constructTableAPIs` / `getDefaultTableOptions`
  фичи + declaration merging через `Table_FeatureMap` / `TableOptions_FeatureMap`. Каждый
  ключ, который плагин выставляет в `options`, объявлен в `TableOptions_FeatureMap` (у плагина
  без своей фичи — запись `<плагин>Plugin`) или в `CommonOptions`: `Table<any, any>` видит все
  записи карты, и опция читается без каста (ADR 0167, PO1–PO2). Факт плагина, который нужен
  ядру, плагин сообщает через точку расширения ядра, а не опцией со своим именем (§3).
- **Реагировать на внешние значения внутри компонента плагина** → подписывайтесь на
  срез через `useSlice(table, key)` / `useTableState(table, selector)`
  ([reactivity.md](reactivity.md)); вызывайте бизнес-функции через `table.getHooks()`.

## Переход между виджетами

У каждой таблицы свой `table.navigation`. Штатная панель и замена приложения принимают одинаковые адреса. Для поиска используйте `{ widget: 'quickSearch' }`. Пример перехода к настройкам колонок из закрывающегося меню:

```ts
const target = { widget: 'settings', section: 'columns' } as const
const result = await table.navigation.open(target, {
  origin: menuItem,
  returnFocus: menuButton,
})
```

Для доступности команды вызовите `canOpen(target)`. При выполнении `open` проверит цель повторно. Результат `opened` означает, что владелец принял переход. При `unavailable` или `failed` верните фокус кнопке закрытого меню, если пользователь ещё не перешёл дальше. При `cancelled` оставьте фокус следующему владельцу.

В своей панели возвращайте из эффекта функцию очистки, полученную от `table.navigation.register('settings', destination)`. Для каждого виджета действует последняя регистрация. После снятия прежняя панель не восстанавливается. Вместо `declareLazy` загружайте панель в `destination.open(target, source, signal)`. После ожидания проверьте `signal.aborted` и доступность раздела до открытия и переноса фокуса. При закрытии верните фокус на `source.returnFocus ?? source.origin`.

См. [ADR 0247](../decisions/0247-widget-navigation.md) и [ADR 0464](../decisions/0464-widget-navigation-boundary.md).
