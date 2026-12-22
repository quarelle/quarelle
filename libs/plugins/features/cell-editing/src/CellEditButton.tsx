/**
 * Правый слот ячейки: кнопка входа в режим правки. Появляется по hover и без него
 * места не занимает (класс cell__button--hidden). Показ
 * гейтит предикат `canEditCell` по контексту ячейки; в режиме правки этой ячейки кнопки
 * нет (её место занял редактор во владельце cellSlot). Ожидание и отказ сохранения кнопка
 * не показывает — их показывает ячейка (ADR 0177, §1, §5); нажатие после отказа открывает
 * правку с отклонённым значением. Кнопка подписана на свою видимость.
 */
import { Pencil } from 'lucide-react'
import { memo } from 'react'

import { sourceOf } from '../../../../grid/engine/src/diagnostics/debugActions'
import type { PluginCellProps } from '../../../../grid/engine/src/extensions/definePlugin'
import { useRowDraftMark } from '../../../../grid/engine/src/actions/drafts/drafts'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { useSliceProjection } from '../../../../grid/engine/src/state/reactivity'
import { usePredicateResult } from '../../../../grid/engine/src/renderVersion'
import { CellAction } from '../../../../grid/rendering/src/ActionPlacement'
import {
  SimpleIconButton,
  type IconButtonProps,
} from '../../../../ui/icon-button/src/IconButton'
import { IconButtonContext } from '../../../../ui/icon-button/src/IconButtonContext'
import { useRoleComponent } from '../../../../ui/roles/src/useRoleComponent'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import { booleanToggle } from './CellEditField'
import { beginEdit } from './editors'
import { EDIT_SESSION_KEY, cellEditingViewOf, isEditingCell } from './session'
import type { CellEditingHooks, CellEditingState } from './types'
import { cellEditingLabels } from './labels'

export const CellEditButton = memo(function CellEditButton(
  props: PluginCellProps<CellEditingHooks>,
) {
  const { row, column, table, hooks } = props
  // Ячейки удалённой строки не правятся (ADR 0178, §7).
  const deleted = useRowDraftMark(table, row.id) === 'deleted'
  // Ответы `canEditCell` — перерисовка, только когда они сменились (ADR 0193).
  const mode = usePredicateResult(() => {
    if (booleanToggle(props)) return 'toggle'
    return hooks.canEditCell(props) ? 'edit' : null
  })

  const shown = useSliceProjection(
    table,
    EDIT_SESSION_KEY,
    (state: CellEditingState) => {
      if (deleted || mode === 'toggle') return false
      if (mode === 'edit')
        return !isEditingCell(state?.active ?? null, row.id, column.id)
      // Отправленное сохранение держит кнопку даже после смены предиката.
      const view = cellEditingViewOf(state, row.id, column.id)
      return !!view && view !== 'editing'
    },
  )
  if (!shown) return null
  return (
    <EditTrigger
      onClick={event => beginEdit(table, row, column, hooks, sourceOf(event))}
    />
  )
})

// Подписки кнопки и состояние подсказки нужны только после проверки видимости.
function EditTrigger({ onClick }: Pick<IconButtonProps, 'onClick'>) {
  const IconButton = useRoleComponent(IconButtonContext, SimpleIconButton)
  const { edit: EditIcon = Pencil } = useIconOverrides()
  const labels = useLocalization()
  return (
    <CellAction>
      {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
      <IconButton label={cellEditingLabels(labels).editCell} onClick={onClick}>
        <EditIcon width={16} height={16} />
      </IconButton>
    </CellAction>
  )
}
