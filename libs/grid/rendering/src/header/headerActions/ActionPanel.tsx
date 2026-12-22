import {
  useNestedPopups,
  NestedPopupsProvider,
} from '../../../../../ui/popup/src/surface/nestedPopup'
// ActionPanel: инлайн-подача действия с панелью (`SlotAction.panel`) — иконка-кнопка
// открывает поповер с содержимым панели. Пока поповер открыт, кнопка видима. Ожидание и
// отказ запроса из панели (фильтр колонки) — под шапкой таблицы, а не на кнопке (ADR 0177, §1).
import { useUiComponent } from '../../controls/components'
import { useRef } from 'react'

import { Popover } from '@base-ui/react/popover'

import { useLocalization } from '../../../../engine/src/localization'
import { IconButton as BuiltinIconButton } from '../../../../../ui/icon-button/src'
import { useGroupHint } from '../../tooltip/rowHint'
import { ActionPlacement } from '../../ActionPlacement'
import {
  type SlotAction,
  toneOf,
} from '../../../../engine/src/actions/headerActions'
import { ActionPanelPopup } from './ActionPanelPopup'
import { useClosingVisible } from './useClosingVisible'
import { type PanelButtonState, panelButtonProps } from './usePanelOpening'
import { useStateWhileOpen } from '../../../../engine/src/actions/headerActions/useStateWhileOpen'

import { actionLook } from './actionLook'

export interface ActionPanelProps {
  action: SlotAction
  context: any
  variant?: 'cell' | 'row'
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Загрузка содержимого панели перед открытием (`SlotAction.preload`). */
  loading?: PanelButtonState
}

export const ActionPanel = ({
  action,
  context,
  variant = 'cell',
  open,
  onOpenChange,
  loading,
}: ActionPanelProps) => {
  const { hint: groupHint, hintVisible: groupVisible } = useGroupHint(
    variant,
    open || !!loading?.pending,
  )
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  const labels = useLocalization()
  const { roots, keepOpen } = useNestedPopups()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [visible, onOpenChangeComplete] = useClosingVisible(open)
  useStateWhileOpen(context.table, visible)

  const { active, draft, shown, label, ariaLabel } = actionLook(
    action,
    context,
    labels,
  )

  const keepVisible = shown || groupVisible
  const button = (
    <Popover.Trigger
      render={
        // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
        <IconButton
          ref={triggerRef}
          className={action.className?.(context)}
          active={active}
          draft={draft}
          tone={toneOf(action, context)}
          count={action.count?.(context)}
          label={label}
          aria-label={ariaLabel}
          {...panelButtonProps(loading)}
        >
          {action.icon(context)}
        </IconButton>
      }
    />
  )

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!keepOpen(next, details)) onOpenChange(next)
      }}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <ActionPlacement
        variant={variant}
        active={keepVisible || visible || !!loading?.pending}
        hint={groupHint}
        trigger={button}
      >
        {/* Попап — внутри обёртки: служебные узлы портала не встают между кнопками ряда. */}
        <NestedPopupsProvider value={roots}>
          <ActionPanelPopup
            action={action}
            context={context}
            anchorRef={triggerRef}
            close={() => onOpenChange(false)}
          />
        </NestedPopupsProvider>
      </ActionPlacement>
    </Popover.Root>
  )
}

ActionPanel.displayName = 'ActionPanel'
