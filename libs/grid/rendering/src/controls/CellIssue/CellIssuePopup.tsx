import { usePopupScroller } from '../../../../../ui/popup/src/scroll/useScrollFade'
import { ThemePortal } from '../../../../../ui/theme/src/portalContainer'
/**
 * Поповер отметки ячейки (ADR 0177, §5; ADR 0178, §6): один на отказ, ошибку данных и черновик —
 * заголовок, тело обычным текстом, внизу — кнопки справа (поповер-панель, ADR 0183). Отдельный чанк —
 * Base UI-поповер тянет позиционирование и хранилища попапов; триггер — обычная кнопка в
 * `CellIssue`.
 */
import { useRoleComponent } from '../../../../../ui/roles/src/useRoleComponent'
import { ButtonContext } from '../../../../../ui/button/src/ButtonContext'
import { type RefObject, useEffect, useId, useState } from 'react'

import { Popover } from '@base-ui/react/popover'

import { Button as BuiltinButton } from '../../../../../ui/button/src'
import { PopupPanel } from '../../../../../ui/popup/src/panel/PopupPanel'
import { PopupSurface } from '../../../../../ui/popup/src/surface/PopupSurface'
import type { CellIssueAction, CellIssueDetail } from './CellIssue.types'

import styles from './CellIssue.module.css'

export interface CellIssuePopupProps {
  open: boolean
  anchor: RefObject<HTMLButtonElement | null>
  title: string
  reason: string
  details?: readonly CellIssueDetail[]
  actions: readonly CellIssueAction[]
  tone: 'error' | 'draft'
  onClose: () => void
}

const CellIssuePopup = ({
  open,
  anchor,
  title,
  reason,
  details,
  actions,
  tone,
  onClose,
}: CellIssuePopupProps) => {
  const Button = useRoleComponent(ButtonContext, BuiltinButton)
  const titleId = useId()
  const scroller = usePopupScroller(
    details?.length ? styles.details : styles.reason,
  )
  // Смонтированный сразу открытым попап Base UI не проигрывает появление: модуль приходит по
  // первому нажатию, поэтому первый кадр — закрытым, открытие — следующим (ADR 0183, PK32).
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  // Главное действие — последним, справа.
  const ordered = [
    ...actions.filter(action => !action.primary),
    ...actions.filter(action => action.primary),
  ]
  return (
    <Popover.Root
      open={open && entered}
      onOpenChange={next => {
        if (!next) onClose()
      }}
      modal={false}
    >
      <ThemePortal primitive={Popover.Portal}>
        <PopupSurface
          positioner={
            <Popover.Positioner anchor={anchor} side="bottom" align="end" />
          }
          popup={
            <Popover.Popup
              finalFocus={anchor}
              aria-labelledby={titleId}
              data-testid="cell-issue-popover"
              data-tone={tone}
            />
          }
          className={styles.popup}
        >
          <PopupPanel
            title={title}
            titleId={titleId}
            footerClassName={styles.actions}
            footer={
              ordered.length > 0
                ? ordered.map(action => (
                    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
                    <Button
                      key={action.id}
                      // Рамка — у главного действия, когда действий несколько (ADR 0097, §4а).
                      variant={
                        action.primary && ordered.length > 1
                          ? 'outline'
                          : 'ghost'
                      }
                      tone={action.tone}
                      data-action={action.id}
                      onClick={() => {
                        onClose()
                        action.onSelect()
                      }}
                    >
                      {action.label}
                    </Button>
                  ))
                : undefined
            }
          >
            {details && details.length > 0 ? (
              <dl {...scroller} data-popup-text="">
                {details.map(detail => (
                  <div key={detail.label} className={styles.detail}>
                    <dt>{detail.label}</dt>
                    <dd>{detail.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p {...scroller} data-popup-text="">
                {reason}
              </p>
            )}
          </PopupPanel>
        </PopupSurface>
      </ThemePortal>
    </Popover.Root>
  )
}

export default CellIssuePopup
