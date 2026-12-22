import {
  useNestedPopups,
  NestedPopupsProvider,
} from '../../../ui/popup/src/surface/nestedPopup'
import { useMenuHint } from '../../../grid/rendering/src/tooltip/rowHint'
// ActionMenu: схлопнутая подача действий слота (кебаб ⋮ + раскрывающееся меню
// Base UI). Закрытое меню перерисовывает ActionsZone по виду зоны, открытое — любая
// смена состояния (useStateWhileOpen).
// Открытием управляет ленивая обёртка (ActionMenu.lazy): контролируемый `open`
// позволяет открыть меню сразу после догрузки чанка, если по плейсхолдеру уже
// кликнули.
import { useRef, useState } from 'react'

import { Menu } from '@base-ui/react/menu'
import { Popover } from '@base-ui/react/popover'

import { useLocalization } from '../../../grid/engine/src/localization'
import { useUiComponent } from '../../../grid/rendering/src/controls/components'
import { IconButton } from '../../../ui/icon-button/src'
import { ActionPlacement } from '../../../grid/rendering/src/ActionPlacement'
import { useIcons } from '../../../grid/rendering/src/icons'
import {
  countActiveActions,
  type SlotAction,
} from '../../../grid/engine/src/actions/headerActions'
import { kebabActive } from '../../../grid/rendering/src/header/headerActions/kebabActive'
import { ActionMenuPopup } from './ActionMenuPopup'
import { ActionPanelPopup } from '../../../grid/rendering/src/header/headerActions/ActionPanelPopup'
import { useCloseOnGridScroll } from '../../popup/src/useCloseOnGridScroll'
import { useClosingVisible } from '../../../grid/rendering/src/header/headerActions/useClosingVisible'
import { GRID_SCROLL_REASON, useMenuLeave } from '../../popup/src/useMenuLeave'
import { usePanelOpening } from '../../../grid/engine/src/actions/headerActions/usePanelOpening'
import type { ActionMenuProps } from '../../../grid/engine/src/actions/headerActions/menuViewContract'
import { useMenuSections } from '../../../grid/engine/src/actions/headerActions'
import { useStateWhileOpen } from '../../../grid/engine/src/actions/headerActions/useStateWhileOpen'

import styles from '../../../ui/popup/src/menu/ActionMenu.module.css'

export const ActionMenu = ({
  actions,
  context,
  variant = 'cell',
  open,
  onOpenChange,
  kebab,
}: ActionMenuProps) => {
  const MenuButton = useUiComponent('IconButton', IconButton)
  const { menu: MenuIcon } = useIcons()
  const labels = useLocalization()
  const [visible, onOpenChangeComplete] = useClosingVisible(open)
  const { extend } = kebab.session
  const sections = useMenuSections(actions, context, labels, undefined, items =>
    extend(items, context),
  )
  const { roots, keepOpen } = useNestedPopups()
  const triggerRef = useRef<HTMLButtonElement>(null)
  // Действие с панелью, открытое из меню: поповер у кнопки кебаба.
  const [panelAction, setPanelAction] = useState<SlotAction | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [panelVisible, onPanelOpenChangeComplete] = useClosingVisible(panelOpen)
  useStateWhileOpen(context.table, visible || panelVisible)
  // Меню закрывается вместе с открытием панели, когда её содержимое готово, и не
  // возвращает фокус на кебаб: фокус забирает панель, а возврат закрыл бы её. Пока
  // содержимое грузится, ожидание видно на кебабе; закрытие меню его отменяет.
  const opening = usePanelOpening(context)
  const panelTakesFocus = useRef(false)
  const openPanel = (action: SlotAction) =>
    opening.request(
      action,
      () => {
        if (action.panelInMenu) {
          sections.enter(action)
          return
        }
        panelTakesFocus.current = true
        setPanelAction(action)
        onOpenChange(false)
        setPanelOpen(true)
      },
      () => onOpenChange(false),
    )
  const leave = useMenuLeave()
  const onMenuOpenChange = (next: boolean, details?: { reason?: string }) => {
    leave.track(next, details?.reason)
    // Escape в разделе — уровень выше, а не закрытие (ADR 0079).
    if (!next && details?.reason === 'escape-key' && sections.back()) return
    if (next) panelTakesFocus.current = false
    else {
      opening.cancel()
      sections.abort()
    }
    onOpenChange(next)
  }

  useCloseOnGridScroll(open, () =>
    onMenuOpenChange(false, { reason: GRID_SCROLL_REASON }),
  )

  // Свёрнутые включённые действия видны на кебабе: точка, имя и показ без наведения. Ждущее
  // действие держит кебаб видимым — в меню его пункт отменяет (ADR 0153, §3); ожидание и отказ
  // — на объекте действия (ADR 0177, §1).
  const activeCount = countActiveActions(actions, context)
  const {
    ref: hintRef,
    hint,
    visible: hintVisible,
  } = useMenuHint(variant, open || opening.pending || panelOpen)
  const shown =
    hintVisible || visible || panelVisible || activeCount > 0 || kebab.running
  const trigger = (
    <Menu.Trigger
      render={
        // eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль выбирает существующий тип из карты приложения.
        <MenuButton
          ref={triggerRef}
          className={styles.trigger}
          label={kebab.title}
          aria-label={kebab.ariaLabel}
          // Дуга — только загрузка панели, процесс вне таблицы (ADR 0177, §2).
          pending={opening.pending}
          data-action-menu={variant}
          data-action-panel-open={panelOpen || undefined}
          data-action-running={kebab.running || undefined}
          onPointerEnter={kebab.intent}
          onFocus={kebab.intent}
          onPointerLeave={kebab.leave}
          onBlur={kebab.leave}
          active={kebabActive(actions, activeCount)}
        >
          <MenuIcon width={16} height={16} />
        </MenuButton>
      }
    />
  )

  return (
    <Menu.Root
      modal={false}
      open={open}
      onOpenChange={(next, details) => {
        if (!keepOpen(next, details)) onMenuOpenChange(next, details)
      }}
      onOpenChangeComplete={next => {
        onOpenChangeComplete(next)
        if (!next) {
          kebab.closed()
          sections.reset()
        }
      }}
    >
      {/*
       * Как остальные кнопки ячейки/заголовка: по наведению или фокусу; пока меню
       * открыто или закрывается, `data-button-active` держит кебаб видимым (ADR 0024,
       * AM24, AM25). Попапы — внутри обёртки: служебные узлы портала не встают между
       * кнопками ряда.
       */}
      <ActionPlacement
        variant={variant}
        hintRef={hintRef}
        hint={hint}
        trigger={trigger}
        active={variant === 'row' ? undefined : shown}
        pinned={variant === 'row' && shown}
      >
        <NestedPopupsProvider value={roots}>
          <ActionMenuPopup
            actions={actions}
            context={context}
            session={kebab.session}
            sections={sections}
            close={() => onMenuOpenChange(false)}
            onOpenPanel={openPanel}
            finalFocus={() => !panelTakesFocus.current && leave.returnFocus()}
            popupRef={leave.popupRef}
          />
          {panelAction && (
            <Popover.Root
              open={panelOpen}
              onOpenChange={(next, details) => {
                if (!keepOpen(next, details)) setPanelOpen(next)
              }}
              onOpenChangeComplete={onPanelOpenChangeComplete}
            >
              <ActionPanelPopup
                action={panelAction}
                context={context}
                anchorRef={triggerRef}
                close={() => setPanelOpen(false)}
              />
            </Popover.Root>
          )}
        </NestedPopupsProvider>
      </ActionPlacement>
    </Menu.Root>
  )
}

ActionMenu.displayName = 'ActionMenu'
