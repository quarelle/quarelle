/**
 * Клавиатурное действие rowExpanding (ADR 0021): `Enter` на ячейке колонки
 * раскрытия раскрывает/сворачивает строку — тем же путём, что и кнопка.
 */
import type { CellKeyboardAction } from '../../../../grid/engine/src/navigation/keyboardActions'
import { readPluginHooks } from '../../../../grid/engine/src/extensions/definePlugin'
import { toggleRowExpanded } from './toggleRowExpanded'
import { rowExpandingLabels } from './labels'
import type { RowExpandingHooks } from './types'

export const toggleExpandedKeyboardAction: CellKeyboardAction = {
  id: 'rowExpanding.toggle',
  scope: 'cell',
  keys: ['Enter'],
  shortcut: {
    combo: 'Enter',
    section: 'navigation',
    label: labels => rowExpandingLabels(labels).shortcutExpand,
  },
  expands: true,
  // Колонка раскрытия (и её уровни под группировкой) — где живёт кнопка.
  visible: ({ row, column }) =>
    column.getServiceColumn()?.pluginId === 'rowExpanding' &&
    row.getCanExpand(),
  run: ({ row, table }) =>
    toggleRowExpanded(
      row,
      readPluginHooks<Partial<RowExpandingHooks>>(table, 'rowExpanding'),
    ),
}
