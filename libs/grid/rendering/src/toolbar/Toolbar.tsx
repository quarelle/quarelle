/**
 * Верхний тулбар грида (ADR 0035): кнопки плагинов из `toolbarSlot`, прижатые
 * вправо, по подгруппам с вертикальными разделителями; слоты с `align: 'start'`
 * (поле поиска, ADR 0045) — слева. Один tab-stop, стрелки
 * ходят по кнопкам (Base UI Toolbar).
 */
import { Fragment, memo } from 'react'

import { Toolbar as Layout } from './composition'
import type { RenderSlots } from '../../../engine/src/assembly/createSlots'
import { RenderSlot } from '../../../engine/src/extensions/renderSlots'
import {
  type ToolbarGroup,
  resolveToolbarSides,
} from '../../../engine/src/panels/toolbar'
import { withViewSettingsButton } from '../../../engine/src/panels/viewSettings'
import type { Table } from '../../../types/src'
import { ViewSettingsButton } from '../settings/ViewSettings/ViewSettingsButton'
import styles from './Toolbar.module.css'

interface ToolbarProps {
  table: Table<any, any>
}

const ToolbarGroups = ({
  groups,
  table,
}: {
  groups: ToolbarGroup[]
  table: Table<any, any>
}) =>
  groups.map((group, index) => (
    <Fragment key={group.id}>
      {index > 0 && <Layout.Separator />}
      <Layout.Group data-group={group.id}>
        <RenderSlot slot={group.items} context={{ table }} />
      </Layout.Group>
    </Fragment>
  ))

// Мемо: перерисовка грида сдвигом окна строк или колонок тулбар не трогает — его кнопки
// подписаны на свои срезы сами (ADR 0149, PS12).
export const Toolbar = memo(({ table }: ToolbarProps) => {
  const slots = (table.getRenderSlots as () => RenderSlots | undefined)()
  const items = withViewSettingsButton(
    slots?.toolbarSlot ?? [],
    table,
    ViewSettingsButton,
  )
  const { start, end } = resolveToolbarSides(items)
  return (
    <Layout>
      {start.length > 0 && (
        <div className={styles.toolbar__start}>
          <ToolbarGroups groups={start} table={table} />
        </div>
      )}
      <div className={styles.toolbar__end}>
        <ToolbarGroups groups={end} table={table} />
      </div>
    </Layout>
  )
})

Toolbar.displayName = 'Toolbar'
