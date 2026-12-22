import type { ActionLabels } from '../actions/actions'
import type { BodyContributions } from './bodyContributions'
import type { ColumnTransform } from '../columns/columnTransforms'
import type { ServiceColumn } from '../assembly/createColumns'
import type { PluginSlot } from '../assembly/createSlots'
import type { DraftKind } from '../actions/drafts/drafts'
import type { NarrowState } from '../assembly/effectiveState'
import type {
  ActionMenuDeclaration,
  ContextMenuAction,
  SlotAction,
} from '../actions/headerActions/types'
import type { KeyboardAction } from '../navigation/keyboardActions'
import type { LabelSet } from '../localization'
import type { PluginDiagnose, PluginInertReason } from './pluginDiagnostics'
import type { PluginWrappers } from './pluginWrappers'
import type { StatusIndicator } from '../panels/statusIndicators'
import type { StubEntry } from '../stubs'
import type { ViewSettingsSection } from '../panels/viewSettings'

/**
 * A plugin entry written by an author (ADR 0164, §3): a fragment of the feature map, table
 * options, and declarative slots, actions and menus. `features` goes into `tableFeatures()`;
 * the rest is folded into table options (`foldEntries`).
 */
export interface TablePlugin<TFeatures extends object = object> {
  id: string
  /**
   * Fragment for `tableFeatures({...})`, for example `{ rowSortingFeature, sortedRowModel,
   * sortFns }`. Optional: an entry may carry only declarative actions or menus
   * (slotActions/actionMenu) without its own feature.
   */
  features?: TFeatures
  /** Presence means enabled. */
  enabled?: boolean
  /** Table options of the feature (for example `{ enableSorting: true }`) — merged into `useTable` options. */
  options?: Record<string, unknown>
  /** The model an interface plugin carries; the core expands it into its own entry (ADR 0120, §3). */
  model?: TablePlugin
  /**
   * Live slice of the plugin's business hooks (callbacks and flags), read through
   * `table.getHooks()`. Unlike `options`/`slots`, it is NOT memoized by the set's signature —
   * it is folded on every render (`foldHooks`) so callbacks stay current when called. The
   * top-level key is the plugin scope.
   */
  hooks?: Record<string, unknown>
  /** The plugin's declarative slots. */
  slots?: PluginSlot[]
  /** Declarative slot actions (kebab or inline). */
  slotActions?: SlotAction[]
  /** The plugin's empty-table stubs — registry entries (ADR 0123). */
  stubs?: StubEntry[]
  /** The plugin's draft kinds (ADR 0178, §1). */
  draftKinds?: DraftKind[]
  /** Label sets of the plugin and of the shared modules it renders (ADR 0182, §8). */
  labels?: readonly LabelSet[]
  /** The plugin's actions in the catalog: name → label or a reference (ADR 0182, §1). */
  actions?: ActionLabels
  /** Declarative context-menu items (ADR 0030). */
  contextMenuActions?: ContextMenuAction[]
  /** Keyboard actions on cells (ADR 0021). */
  keyboardActions?: KeyboardAction[]
  /** What the plugin does to the data per column and how to remove it (ADR 0204, §2). */
  columnTransforms?: ColumnTransform[]
  /** "View settings" sections (ADR 0215, §5). */
  viewSettingsSections?: ViewSettingsSection[]
  /** Active data indicators contributed to the status bar summary. */
  statusIndicators?: StatusIndicator[]
  /** A menu plugin's declaration: which slots get the kebab menu. */
  actionMenu?: ActionMenuDeclaration
  /** Inert reason for `table.getPluginDiagnostics()` (ADR 0022). */
  diagnose?: PluginDiagnose
  /** The plugin's service column (for example, the expand or selection column). */
  column?: ServiceColumn
  /**
   * Imperative setup AFTER the table is created (a generic escape hatch): a side effect that
   * can't be expressed through a feature or options (for example, rowActions writes an
   * auto-width slice through `table.setColumnAutoSizing`). The core runs the setups of active
   * entries in one `useEffect`; it may return a cleanup.
   */
  setup?: (table: unknown) => void | (() => void)
  /**
   * Narrows state slices by plugin parameters (ADR 0039, §4): "stored → allowed" per slice key.
   * The core gives TanStack the effective value without rewriting the stored one.
   */
  narrow?: Record<string, NarrowState>
  /**
   * Reconciles plugin state with the table after every render (ADR 0040, §2): the core calls
   * it for every present entry, including disabled ones. It must be cheap when there is
   * nothing to reconcile.
   */
  reconcile?: (table: unknown, context: PluginReconcileContext) => void
}

/** Внутренняя запись плагина: поля, которые ставят ядро и `definePlugin` (ADR 0164, §3). */
export interface PluginEntry<
  TFeatures extends object = object,
> extends TablePlugin<TFeatures> {
  /** Аргументы фабрики `definePlugin` (ADR 0039): из них ядро пересобирает настройку. */
  args?: unknown
  /** Render-only overrides; excluded from model and setup signatures. */
  views?: Readonly<Record<string, unknown>>
  /** Ключ аргументов по значению; смена ключа пересобирает `configure`. */
  argsKey?: string
  /**
   * Аргументы-договоры на время жизни таблицы (напр. `server`, ADR 0039): ядро
   * держит их значение с момента монтирования, смена на лету — dev-warn.
   */
  lifetimeArgs?: readonly string[]
  /**
   * Аргументы-функции, влияющие на отрисовку (ADR 0039): новая ссылка на такую
   * функцию перерисовывает ячейки. Колбэки `on*` сюда не входят.
   */
  refreshArgs?: readonly string[]
  /**
   * Срезы из аргументов плагина: `<срез>`, `on<Срез>Change`, `initial<Срез>` — TanStack
   * (ADR 0120, §4) и локальный срез `plugin:<id>` (ADR 0171, §4).
   */
  stateSlices?: PluginStateSlice[]
  /** Кто включил запись — интерфейс свою модель (MP16) или ядро свою (ADR 0170): в диагностике её нет. */
  includedBy?: string
  /** Причина инертности, заданная ядром по составу набора (`'addedAfterMount'`…). */
  inertReason?: PluginInertReason
  /**
   * Настройка из вида аргументов (функции — стабильные обёртки). Ядро зовёт её при
   * смене `argsKey` вместо готовых `options`/`slots`/`actionMenu`/`setup`.
   */
  configure?: (args: any) => PluginConfiguration
  model?: PluginEntry
  /** Обёртки и декораторы тела и шапки плагина перетаскивания (ADR 0168, §2). */
  wrappers?: PluginWrappers
  /** Вклад в ячейку и строку тела, корень грида и клавиши навигации (ADR 0170, §3). */
  body?: BodyContributions
}

/** Срез TanStack, заданный аргументами плагина; `undefined` — аргумент не передан. */
export interface PluginStateSlice {
  key: string
  value: unknown
  onChange?: (next: unknown) => void
  initial: unknown
}

export interface PluginReconcileContext {
  enabled: boolean
  /** The plugin's hooks: live when enabled, from the entry when disabled. */
  hooks: Record<string, unknown>
}

/** Поля записи, которые зависят от аргументов фабрики. */
export type PluginConfiguration = Partial<
  Pick<
    PluginEntry,
    'options' | 'slots' | 'actionMenu' | 'setup' | 'narrow' | 'body'
  >
>
