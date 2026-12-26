/**
 * Снимок активности подключённых плагинов (`table.getPluginDiagnostics()`,
 * ADR 0022, PC12–PC14). Считается на момент вызова по текущему состоянию, а не по
 * мере рендера: инертен ли плагин, решает его `diagnose` — та же проверка, что
 * гасит его `getCan*`.
 */
import {
  logError,
  logWarn,
  type LoggerHost,
} from '../../../../runtime/diagnostics/src/logger'

/** Why an attached plugin currently does nothing. */
export type PluginInertReason =
  | 'disabled'
  | 'multiLevelHeader'
  | 'grouping'
  | 'sorting'
  | 'filtering'
  | 'noToolbar'
  | 'noStatusBar'
  | 'noFooter'
  | 'partialRows'
  | 'noActions'
  | 'noRowCount'
  | 'noGetRows'
  | 'serverRowModel'
  | 'addedAfterMount'
  | 'removedAfterMount'
  | (string & {})

export type PluginDiagnostic =
  | { id: string; status: 'active' }
  | { id: string; status: 'inert'; reason: PluginInertReason }
  | { id: string; status: 'error'; error: string }

/** Plugin check: the inert reason, or `undefined` when the plugin works. */
export type PluginDiagnose = (table: unknown) => PluginInertReason | undefined

/**
 * Строки ведёт серверная модель (ADR 0138, §13): клиентские страницы, лента, перестановка,
 * группировка и дерево в этом режиме ничего не делают.
 */
export const serverRowModelReason = (
  table: unknown,
): PluginInertReason | undefined =>
  typeof (table as { options?: { getRowSource?: unknown } }).options
    ?.getRowSource === 'function'
    ? 'serverRowModel'
    : undefined

/** `diagnose` плагина, у которого нет условий инертности (ADR 0036, PQ1). */
export const neverInert: PluginDiagnose = () => undefined

type ActionsTable = {
  options: {
    slotActions?: Partial<Record<string, readonly unknown[]>>
    actionMenu?: Partial<Record<string, unknown>>
    contextMenuActions?: readonly unknown[]
  }
}

/** `'noActions'`, если ни в одном из слотов нет действий (ADR 0036, PQ3). */
export const noSlotActionsReason = (
  table: unknown,
  slots: readonly string[],
): PluginInertReason | undefined => {
  const { slotActions } = (table as ActionsTable).options
  return slots.some(slot => (slotActions?.[slot]?.length ?? 0) > 0)
    ? undefined
    : 'noActions'
}

/** Слоты, которые схлопывает плагин-меню (по свёрнутой карте `actionMenu`). */
export const menuSlotsOf = (table: unknown, candidates: readonly string[]) =>
  candidates.filter(slot => (table as ActionsTable).options.actionMenu?.[slot])

/** Контекстное меню без пунктов (ADR 0036, PQ3). */
export const noContextMenuActionsReason = (
  table: unknown,
  own: readonly { id: string }[] = [],
): PluginInertReason | undefined =>
  ((table as ActionsTable).options.contextMenuActions ?? []).some(
    action => !own.some(item => item.id === (action as { id?: string }).id),
  )
    ? undefined
    : 'noActions'

export interface PluginDiagnosticSource {
  id: string
  enabled?: boolean
  diagnose?: PluginDiagnose
  /** Причина, заданная ядром (состав набора, ADR 0039); важнее `enabled` и `diagnose`. */
  reason?: PluginInertReason
}

/** Предупреждает о каждой инертной записи снимка, кроме `disabled` (ADR 0036, PQ2). */
export const warnInertPlugins = (
  diagnostics: readonly PluginDiagnostic[],
  table: unknown,
): void => {
  for (const diagnostic of diagnostics) {
    if (diagnostic.status === 'inert' && diagnostic.reason !== 'disabled') {
      warnPluginInert(table, diagnostic.id, diagnostic.reason)
    }
  }
}

/** Первая пойманная ошибка каждого плагина таблицы (ADR 0037). */
export interface PluginErrorRegistry {
  get: (pluginId: string) => string | undefined
  report: (pluginId: string, error: unknown) => void
}

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

export const createPluginErrorRegistry = (
  table: unknown,
): PluginErrorRegistry => {
  const errors = new Map<string, string>()
  return {
    get: pluginId => errors.get(pluginId),
    report: (pluginId, error) => {
      const message = errorMessage(error)
      if (!errors.has(pluginId)) {
        errors.set(pluginId, message)
      }
      // Падение слышно и в проде: порог по умолчанию там глушит всё.
      const { logLevel = 'error' } = (table as LoggerHost).options ?? {}
      logError(
        { options: { logLevel } },
        `${pluginId} crashed: ${message}`,
        `${pluginId}:error`,
      )
    },
  }
}

/** Сообщить таблице об ошибке плагина; без commonFeature — no-op. */
export const reportPluginError = (
  table: unknown,
  pluginId: string,
  error: unknown,
): void =>
  (
    table as {
      reportPluginError?: (pluginId: string, error: unknown) => void
    } | null
  )?.reportPluginError?.(pluginId, error)

export const resolvePluginDiagnostics = (
  sources: readonly PluginDiagnosticSource[],
  table: unknown,
  errors?: PluginErrorRegistry,
): PluginDiagnostic[] =>
  sources.map(({ id, enabled, diagnose, reason: forced }): PluginDiagnostic => {
    const known = errors?.get(id)
    if (known !== undefined) {
      return { id, status: 'error', error: known }
    }
    let reason: PluginInertReason | undefined
    try {
      reason = forced ?? (enabled === false ? 'disabled' : diagnose?.(table))
    } catch (error) {
      errors?.report(id, error)
      return { id, status: 'error', error: errorMessage(error) }
    }
    return reason === undefined
      ? { id, status: 'active' }
      : { id, status: 'inert', reason }
  })

const INERT_MESSAGES: Record<string, string> = {
  multiLevelHeader: 'not supported under a multi-level header',
  grouping: 'rowGrouping is in control while grouping is active',
  sorting: 'sorting decides the order of rows while it is active',
  noToolbar:
    'the toolbar is turned off (enableToolbar: false), so the plugin has no place to show',
  noStatusBar:
    'the status bar is turned off (enableStatusBar: false), so the plugin has no place to show',
  noFooter:
    'the footer is turned off (enableFooter: false), so the plugin has no place to show',
  partialRows:
    'the grid holds only some of the rows, so their sum is not the total; show the total from the server in your own footer',
  noActions: 'nothing to show: no plugin added actions',
  noRowCount: 'server mode needs rowCount (0 until the server answers)',
  addedAfterMount:
    'added to plugins after mount: TanStack v9 collects features in the constructor, so the plugin is not connected; keep it in the set with enabled: false or recreate the table (key)',
  removedAfterMount:
    'removed from plugins after mount: the feature stays in the table and is turned off as with enabled: false; keep the plugin in the set with enabled: false or recreate the table (key)',
}

/**
 * Dev-warn инертности (ADR 0022, 0036): один раз на `<pluginId>:<reason>`. Зовётся
 * из `getCan*` (только когда потребитель фичу запросил) и ядром при монтировании.
 */
export const warnPluginInert = (
  table: unknown,
  pluginId: string,
  reason: PluginInertReason,
  detail = INERT_MESSAGES[reason] ?? reason,
): void =>
  logWarn(
    table as Parameters<typeof logWarn>[0],
    `${pluginId} is inert: ${detail}`,
    `${pluginId}:${reason}`,
  )
