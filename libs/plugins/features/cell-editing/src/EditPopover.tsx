import {
  useNestedPopups,
  NestedPopupsProvider,
} from '../../../../ui/popup/src/surface/nestedPopup'
import { ThemePortal } from '../../../../ui/theme/src/portalContainer'
/**
 * Поповер правки под ячейкой (ADR 0175): в ячейке — текст значения, под ней — поповер
 * редактора. Escape и прокрутка таблицы отменяют правку (ED23), уход из поповера — `onLeave`;
 * клавиши поповера не доходят до навигации грида, фокус после закрытия возвращается в ячейку.
 */
import { useUiComponent } from '../../../../grid/rendering/src/controls/components'
import { type ReactNode, type RefObject, useId, useEffect, useRef } from 'react'

import { Popover } from '@base-ui/react/popover'

import { restoreFocusIfLost } from '../../../../grid/engine/src/navigation/keyboardNavigation/actions'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { Button as BuiltinButton } from '../../../../ui/button/src'
import { PopupFooter } from '../../../../ui/popup/src/panel/PopupPanel'
import { PopupSurface } from '../../../../ui/popup/src/surface/PopupSurface'
import { useCloseOnGridScroll } from '../../../popup/src/useCloseOnGridScroll'

import styles from './EditPopover.module.css'
import { cellEditingLabels } from './labels'

/**
 * Фокус ушёл на другой элемент страницы. Снятый фокус (`blur` в никуда — так его снимает и
 * приложение) правку не закрывает.
 */
export const movedFocus = (details: { reason: string; event?: Event }) =>
  details.reason === 'focus-out' &&
  !!(details.event as FocusEvent | undefined)?.relatedTarget

/** Правка закрылась — фокус в ячейку якоря, если он пропал вместе с поповером. */
export const useFocusReturn = (
  anchor: RefObject<HTMLElement | null>,
  nested = false,
) =>
  useEffect(() => {
    const element = anchor.current?.closest<HTMLElement>(
      '.data-grid__body-cell',
    )
    return () => {
      if (!element) return
      restoreFocusIfLost(element, nested)
    }
  }, [anchor, nested])

/** «Очистить значение» — внизу поповера правки, отдельно от списка (ED16). */
export const ClearValue = ({ onClear }: { onClear: () => void }) => {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  return (
    <PopupFooter>
      {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
      <Button variant="ghost" onClick={onClear} data-testid="edit-clear-value">
        {cellEditingLabels(labels).editClear}
      </Button>
    </PopupFooter>
  )
}

export const EditPopover = ({
  text,
  label,
  testId,
  initialFocus,
  nested = false,
  onCancel,
  onLeave,
  children,
}: {
  /** Текст значения в ячейке под поповером. */
  text: string
  label: string
  testId: string
  /** Что получает фокус при открытии; `true` — первый фокусируемый. */
  initialFocus: (popup: HTMLElement | null) => HTMLElement | true
  nested?: boolean
  onCancel: () => void
  /** Уход из поповера: нажатие или фокус на другом элементе. */
  onLeave: () => void
  children: ReactNode
}) => {
  const anchor = useRef<HTMLSpanElement>(null)
  const id = useId()
  const { roots, keepOpen } = useNestedPopups()
  const left = useRef(false)
  const leave = () => {
    if (!nested || !left.current) {
      left.current = true
      onLeave()
    }
  }
  const popup = useRef<HTMLDivElement>(null)
  useFocusReturn(anchor, nested)
  useCloseOnGridScroll(true, onCancel)

  return (
    <span ref={anchor} className={styles.anchor}>
      {!nested && text}
      <Popover.Root
        open
        triggerId={nested ? id : undefined}
        modal={false}
        onOpenChange={(open, details) => {
          if (open || (nested && keepOpen(open, details))) return
          if (details.reason === 'escape-key') onCancel()
          else if (details.reason === 'outside-press' || movedFocus(details))
            leave()
        }}
      >
        {nested && (
          <Popover.Trigger
            nativeButton={false}
            render={<span />}
            tabIndex={-1}
            id={id}
            onFocus={leave}
          >
            {text}
          </Popover.Trigger>
        )}
        <ThemePortal primitive={Popover.Portal}>
          <PopupSurface
            positioner={
              <Popover.Positioner anchor={anchor} side="bottom" align="start" />
            }
            popup={
              <Popover.Popup
                ref={popup}
                onBlur={
                  nested
                    ? event => {
                        const next = event.relatedTarget
                        if (
                          next instanceof Node &&
                          !event.currentTarget.contains(next) &&
                          !Array.from(roots).some(r => r.contains(next))
                        )
                          leave()
                      }
                    : undefined
                }
                aria-label={label}
                initialFocus={() => initialFocus(popup.current)}
                finalFocus={false}
                data-testid={testId}
                // Клавиши поповера — его, а не навигации грида.
                onKeyDown={event => event.stopPropagation()}
              />
            }
            className={styles.popup}
          >
            {nested ? (
              <NestedPopupsProvider value={roots}>
                {children}
              </NestedPopupsProvider>
            ) : (
              children
            )}
          </PopupSurface>
        </ThemePortal>
      </Popover.Root>
    </span>
  )
}
