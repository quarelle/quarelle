/**
 * Нижняя панель грида (ADR 0038): сведения о данных из `statusBarSlot` — слева
 * слоты `align: 'start'`, справа `'end'`. Роль не задаёт: содержимое размечает плагин.
 * На узкой ширине панель сжимается (SB7–SB13): см. `useStatusBarLayout`.
 */
import { memo } from 'react'
import type { StatusBarSlot } from '../../../engine/src/assembly/createSlots'
import { RenderSlot } from '../../../engine/src/extensions/renderSlots'
import { resolveStatusBarSides } from '../../../engine/src/panels/statusBar'
import type { Table } from '../../../types/src'
import { CompactStatusBarContext } from './compactStatusBar'
import styles from './StatusBar.module.css'
import { useStatusBarLayout } from './useStatusBarLayout'

interface StatusBarProps {
  table: Table<any, any>
  slot: StatusBarSlot
  /** Keep plugin slots current across structural updates, independently of viewport renders. */
  state: object
  rows: readonly unknown[]
}

// Selection counts subscribe independently of structural grid updates (HR5).
export const StatusBar = memo(function StatusBar({
  table,
  slot,
}: StatusBarProps) {
  const { start, end } = resolveStatusBarSides(slot)
  const { layout, barRef, startRef, endRef } = useStatusBarLayout()

  return (
    <CompactStatusBarContext.Provider value={layout !== 'full'}>
      <div
        ref={barRef}
        className={styles['status-bar']}
        data-testid="data-grid-status-bar"
        data-status-bar-layout={layout}
      >
        <div
          ref={startRef}
          className={styles['status-bar__side']}
          data-align="start"
        >
          <RenderSlot slot={start} context={{ table }} />
        </div>
        <div
          ref={endRef}
          className={styles['status-bar__side']}
          data-align="end"
        >
          <RenderSlot slot={end} context={{ table }} />
        </div>
      </div>
    </CompactStatusBarContext.Provider>
  )
})
