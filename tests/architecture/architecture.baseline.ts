/**
 * Базы стражей слоёв (ADR 0163, §2): нарушения на момент принятия, у каждого — причина и
 * находка аудита 2026-10-31 (`docs/research/architecture-audit-2026-10-31.md`). Базы только
 * сокращаются: исправленное место уходит из базы, иначе страж падает.
 */

/** LB1: рёбра в запрещённый слой. */
export const LAYER_EDGES: Record<string, string> = {}

/** LB2: модули ядра, которые импортируют только плагины, — долг: модуль переедет. */
export const CORE_PLUGIN_ONLY: Record<string, string> = {}

/**
 * LB2: API ядра для плагинов (ADR 0166, §4) — модуль нужен самому ядру и открыт плагинам;
 * извне его читают только плагины и `shared/`.
 */
export const CORE_PLUGIN_API: Record<string, string> = {
  'libs/grid/engine/src/values/lookup.ts':
    'ядро регистрирует загрузчики при создании колонки, редактор и фильтр используют общую конфигурацию справочника (ADR 0463)',
  'libs/grid/engine/src/columns/autosize.ts':
    'измеряемые колонки: набор ставит автоподбор плагина columnSizing, окно колонок ядра держит их отрисованными (ADR 0217, §1)',
  'libs/grid/engine/src/rows/rowEngine/displayChildren.ts':
    'дети строки в порядке показа: пишут стадии фильтра и сортировки, читают раскрытие и страница (ADR 0200, §4)',
  'libs/grid/engine/src/rows/rowEngine/memoryStore.ts':
    'хранилище строк в памяти: модель ядра по умолчанию и ленивое дерево собирают из data одним обходом (ADR 0200, §2)',
  'libs/grid/engine/src/rows/rowPosition.ts':
    'место строки в данных знает хранилище: его читают модели строк, перетаскивание и транзакции (ADR 0200, §5)',
  'libs/grid/engine/src/rows/rowEngine/engine.ts':
    'движок строк: стадии конвейера приносят плагины моделей обёрткой слота, порядок стадий — ядра (ADR 0200)',
  'libs/grid/engine/src/navigation/keyboardNavigation/actions.ts':
    'возврат фокуса в ячейку: им пользуется навигация ядра и редактор даты, чей поповер уносит фокус в портал (ADR 0175)',
  'libs/grid/engine/src/rows/dataChanges.ts':
    'смена data по тождеству строк: собирает модель ядра по умолчанию и ленивую модель дерева, запись смены читают модели строк (ADR 0194)',
  'libs/grid/engine/src/transactions/dataFollow.ts':
    'смена data клиента: замечает таблица, слушают активная ячейка ядра и выделение cellSelectionModel (ADR 0194, §6)',
  'libs/grid/engine/src/rows/incrementalCoreRowModel.ts':
    'модель ядра по умолчанию и автосбросы смены data: их берёт и ленивая модель дерева (ADR 0194)',
  'libs/grid/engine/src/rows/rowEngine/rowDict.ts':
    'словарь хранилища с версиями: модель ядра, ленивая модель дерева и стадия фильтра правят его на месте (ADR 0200, §2)',
  'libs/grid/engine/src/rows/rowChanges.ts':
    'подсказка виртуализатору: пишут модели строк, читает виртуализатор ядра (ADR 0145)',
  'libs/grid/engine/src/rows/rowHierarchy.ts':
    'иерархия строк: выставляют модели дерева и группировки, читают навигация ядра и rowDragging (ADR 0168, ADR 0170)',
  'libs/grid/engine/src/scroll/scrollGridTo.ts':
    'прокрутка грида: ею прокручивают ядро и кнопка «наверх» (ADR 0105)',
}

/** LB5: чтения ключей опций плагина вне его семьи и его кода в `shared/` — `файл: ключ`. */
export const FOREIGN_OPTION_READS: Record<string, string> = {}

/** LB7: модули, которые дополняют `ColumnMeta`. */
export const COLUMN_META_AUGMENTATIONS: Record<string, string> = {}

/** LB9: приведения `….options` к `any`, `unknown as …` и литералу — число по модулю. */
export const OPTION_CASTS: Record<string, { count: number; reason: string }> =
  {}
