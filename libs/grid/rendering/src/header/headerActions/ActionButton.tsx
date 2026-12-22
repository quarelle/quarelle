/**
 * ActionButton: инлайн-подача действия слота (иконка-кнопка с тултипом). Ожидание и отказ
 * действия кнопка не показывает — они на объекте действия (ADR 0177, §1); пока действие ждёт,
 * кнопка видна без наведения, повторное нажатие не принимается. Реактивность даёт родительская
 * ActionsZone (подписка на состояние).
 */

import { useLocalization } from '../../../../engine/src/localization'
import { availableShortcut } from '../../../../engine/src/input/keyboardShortcut'
import { logWarn } from '../../../../../runtime/diagnostics/src/logger'
import { useUiComponent } from '../../controls/components'
import { IconButton as BuiltinIconButton } from '../../../../../ui/icon-button/src'
import { useGroupHint } from '../../tooltip/rowHint'
import { ActionPlacement } from '../../ActionPlacement'
import {
  actionStatusKey,
  readSyncDisabled,
  useActionStatus,
  runMenuAction,
  toneOf,
  type ActionStatus,
  type SlotAction,
} from '../../../../engine/src/actions/headerActions'

import { actionLook } from './actionLook'

interface ActionButtonProps {
  action: SlotAction
  context: any
  variant?: 'cell' | 'row'
}

// НЕ memo: реактивность даёт родительская ActionsZone (подписка на состояние).
// Дескрипторы читают ЖИВЫЕ методы колонки/строки (getIsSorted и т.п.) через
// `context`, чья ссылка может не меняться — memo по context заморозил бы иконку.
export const ActionButton = ({
  action,
  context,
  variant = 'cell',
}: ActionButtonProps) => {
  const { hint: groupHint, hintVisible: groupVisible } = useGroupHint(variant)
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  const labels = useLocalization()
  const entry = useActionStatus(
    context.table,
    (status: ActionStatus) => status[actionStatusKey(action, context)],
  )
  if (action.visible?.(context) === false) {
    return null
  }

  const syncDisabled = readSyncDisabled(action, context)
  if (syncDisabled === 'async') {
    logWarn(
      context.table,
      `Действие «${action.id}»: асинхронный disabled поддержан только в меню — инлайн-кнопка заблокирована (ADR 0078).`,
      `async-disabled-inline:${action.id}`,
    )
  }
  const disabled = syncDisabled !== false
  const { active, draft, shown, label, ariaLabel } = actionLook(
    action,
    context,
    labels,
  )

  const shortcut = availableShortcut(context.table, labels, action.shortcut)
  const keepVisible = shown || !!entry?.pending || groupVisible
  const button = (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип кнопки берётся из карты экземпляра.
    <IconButton
      className={action.className?.(context)}
      active={active}
      draft={draft}
      tone={toneOf(action, context)}
      count={action.count?.(context)}
      onClick={event =>
        runMenuAction(action, context, event, { keepError: false })
      }
      disabled={disabled}
      aria-disabled={disabled}
      label={label}
      tooltip={shortcut ? `${label} · ${shortcut.text}` : undefined}
      aria-label={ariaLabel}
      aria-keyshortcuts={shortcut?.aria}
      data-action-id={action.id}
    >
      {action.icon(context)}
    </IconButton>
  )

  return (
    <ActionPlacement
      variant={variant}
      active={keepVisible}
      hint={groupHint}
      trigger={button}
    />
  )
}

ActionButton.displayName = 'ActionButton'
