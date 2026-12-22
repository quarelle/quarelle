import '../../theme/src/theme.css'
import { hasContent } from '../../composition/src/composition'
import type { FocusEvent, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { useId, useRef, useState } from 'react'
import { useUiIcons } from '../../icons/src/uiIcons'
import { isKeyboardInput, Tooltip } from '../../tooltip/src/Tooltip'
import styles from './ListItem.module.css'

/** One record. A surrounding list owns list semantics and focus after removal. */
export interface ListItemProps {
  /** Non-interactive content naming the primary action. */
  title: ReactNode
  /** Non-interactive description of the record. */
  children?: ReactNode
  /** Decorative content before the title, hidden from assistive technology. */
  start?: ReactNode
  /** Non-interactive metadata between the title and actions. */
  end?: ReactNode
  /** Independent buttons, outside the primary button. */
  actions?: ReactNode
  /** Makes the record actionable without capturing clicks on its buttons. */
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void
}

/** Additional data for a list item rendered in a popup.
 * @inline
 */
export interface ListItemRoleProps extends ListItemProps {
  /** Explain the leading marker on hover and keyboard focus. */
  startHint?: string
  /** Message from a failed operation on the record. */
  error?: string
  /** Use intrinsic height instead of reserving two lines for the description. */
  fit?: boolean
}

/** A record with optional primary and secondary actions. */
export function ListItem(props: ListItemProps) {
  return <Entry {...props} fit />
}

export function PopupListItem(props: ListItemRoleProps) {
  return <Entry {...props} inPopup />
}

function Entry({
  start,
  startHint,
  title,
  onAction,
  end,
  actions,
  fit,
  error,
  children,
  inPopup = false,
}: ListItemRoleProps & { inPopup?: boolean }) {
  const id = useId()
  const showRef = useRef<HTMLButtonElement>(null)
  // Подсказка точки по фокусу с клавиатуры на записи (ADR 0232, KX9; WCAG 1.4.13).
  const [hintShown, setHintShown] = useState(false)
  const onFocus = () => {
    if (startHint && isKeyboardInput()) setHintShown(true)
  }
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null))
      setHintShown(false)
  }
  // Escape сперва скрывает подсказку, не уводя фокус; следующий — закрывает поповер.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || !hintShown) return
    event.stopPropagation()
    event.preventDefault()
    setHintShown(false)
  }
  const { loadMoreFailed: ErrorIcon } = useUiIcons()
  const body = hasContent(children) || !!error
  return (
    <div
      className={
        inPopup ? styles.entry : `${styles.entry} ${styles.standalone}`
      }
      data-qrl-ui={inPopup ? undefined : ''}
      data-popup-entry={inPopup ? '' : undefined}
      data-list-item=""
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      data-fit={fit || undefined}
    >
      {hasContent(start) && (
        <span className={styles.mark} data-popup-entry-mark="" aria-hidden>
          {start}
        </span>
      )}
      {hasContent(start) && startHint && (
        <Tooltip
          interactive={false}
          title={startHint}
          longPress
          shown={hintShown}
        >
          <span
            className={styles.markHint}
            data-popup-entry-mark-hint=""
            data-show={onAction ? '' : undefined}
            aria-hidden
            onClick={() => showRef.current?.click()}
          />
        </Tooltip>
      )}
      <div className={styles.head}>
        {onAction ? (
          // Переход озвучивает подпись, а содержимое облачка — описанием.
          <button
            ref={showRef}
            type="button"
            className={styles.show}
            data-popup-entry-label=""
            data-action={inPopup ? 'show' : undefined}
            aria-describedby={body ? id : undefined}
            onClick={onAction}
          >
            {title}
          </button>
        ) : (
          <span className={styles.label} data-popup-entry-label="">
            {title}
          </span>
        )}
        {end}
        {hasContent(actions) && <div className={styles.actions}>{actions}</div>}
      </div>
      {body && (
        <div id={id} className={styles.body}>
          {children}
          {error && (
            <span className={styles.error} data-popup-entry-error="">
              <ErrorIcon className={styles.errorIcon} aria-hidden />
              {error}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
