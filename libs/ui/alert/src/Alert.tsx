/**
 * Плашка (ADR 0096, §9): иконка, заголовок, описание одной строкой, действие и кнопка
 * закрытия. Появляется и уходит плавно; уходя, держит последний вид и не
 * откликается на указатель. Положение задаёт потребитель (`className`), ширину
 * ограничивает и `--qrl-alert-cap`. Тоны успеха и нейтральный, самостоятельный уход — ADR 0227, §8.
 */
import '../../theme/src/theme.css'
import {
  useRoleComponent,
  useOptionalRoleComponent,
} from '../../roles/src/useRoleComponent'
import { IconButtonContext } from '../../icon-button/src/IconButtonContext'
import { AlertContext, type AlertRoleProps } from './AlertContext'
import {
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from 'react'

import clsx from 'clsx'

import { useLatest } from '../../../runtime/react/src/useLatest'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { IconButton as BuiltinIconButton } from '../../icon-button/src'
import { useUiIcons } from '../../icons/src/uiIcons'
import { Tooltip } from '../../tooltip/src'
import { useClippedText } from '../../tooltip/src/useClippedText'
import { usePresence } from '../../motion/src/usePresence'
import { useAlertHeight } from './useAlertHeight'

import styles from './Alert.module.css'

export interface AlertProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'children'
> {
  /**
   * Set to false to collapse the alert. Keep it mounted until the transition ends.
   *
   * @defaultValue `true`
   */
  shown?: boolean
  /**
   * Overrides the icon. Pass false to hide it.
   *
   * @defaultValue Icon for the current tone
   */
  icon?: ReactNode
  /** Heading and accessible name. */
  title: string
  /** Additional details. */
  description?: string
  /**
   * Inline content wraps automatically. Stacked actions always appear below the text.
   *
   * @defaultValue `'inline'`
   */
  layout?: 'inline' | 'stacked'
  /** Action for the message. Button handles its pending state. */
  action?: ReactNode
  /** Accessible name and handler of the close button. */
  dismiss?: { label: string; onClick: () => void }
  /**
   * Message tone and corresponding icon.
   *
   * @defaultValue `'neutral'`
   */
  tone?: 'success' | 'neutral' | 'warning' | 'error'
  /** Milliseconds before onHide. No timer by default. */
  hideAfter?: number
  /** Called on timeout. Set shown to false to hide the message. */
  onHide?: () => void
}

// Grid banners and Question historically omit tone to render no default icon.
export function PublicAlert({ tone = 'neutral', ...props }: AlertProps) {
  return <Alert {...props} tone={tone} />
}

export const Alert = ({
  titleId: ownerTitleId,
  shown = true,
  layout = 'inline',
  icon: liveIcon,
  title: liveTitle,
  description: liveDescription,
  action: liveAction,
  dismiss,
  tone: liveTone,
  hideAfter,
  onHide,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...rest
}: AlertProps & { titleId?: string }) => {
  const CustomAlert = useOptionalRoleComponent<AlertRoleProps>(AlertContext)
  const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
  const {
    clear: DismissIcon,
    alertSuccess: SuccessIcon,
    alertNeutral: NeutralIcon,
    alertWarning: WarningIcon,
    loadFailed: ErrorIcon,
  } = useUiIcons()
  const { mounted, leaving, ref } = usePresence<HTMLDivElement>(shown)
  useIsomorphicLayoutEffect(() => {
    const root = ref.current
    if (ownerTitleId || !mounted || !root) return
    // Establish a starting style only on mount. Reopening reverses the live transition.
    root.setAttribute('data-alert-start', '')
    getComputedStyle(root).getPropertyValue('opacity')
    root.removeAttribute('data-alert-start')
  }, [mounted, ref, ownerTitleId])
  useIsomorphicLayoutEffect(() => {
    const root = ref.current
    if (root) root.inert = leaving || !!rest.inert
  }, [leaving, mounted, ref, rest.inert])
  const generatedTitleId = useId()
  const titleId = ownerTitleId ?? generatedTitleId
  const [pointerInside, setPointerInside] = useState(false)
  const [focusInside, setFocusInside] = useState(false)
  useIsomorphicLayoutEffect(() => {
    const root = ref.current
    if (!focusInside || !root || hideAfter === undefined) return
    // Removing a focused descendant does not consistently dispatch blur.
    const sync = () => {
      if (!root.contains(root.ownerDocument.activeElement))
        setFocusInside(false)
    }
    const observer = new MutationObserver(sync)
    observer.observe(root, { childList: true, subtree: true })
    sync()
    return () => observer.disconnect()
  }, [focusInside, ref, hideAfter])
  const onHideRef = useLatest(onHide)
  const counting =
    !ownerTitleId &&
    shown &&
    hideAfter !== undefined &&
    !pointerInside &&
    !focusInside
  // Уход указателя или фокуса запускает отсчёт заново, с полного срока.
  useEffect(() => {
    if (!counting) {
      return
    }
    const timer = setTimeout(() => onHideRef.current?.(), hideAfter)
    return () => clearTimeout(timer)
  }, [counting, hideAfter, onHideRef])
  // Уходя, плашка держит последний вид: причину и кнопку снимает тот, кто её закрыл, а
  // без них она сжалась бы к центру, и текст поехал бы (LE24).
  // Тон и иконка — тоже: снятый тон подставил бы иконку отказа на время ухода.
  const [held, setHeld] = useState({
    title: liveTitle,
    description: liveDescription,
    action: liveAction,
    tone: liveTone,
    icon: liveIcon,
  })
  if (
    shown &&
    (held.title !== liveTitle ||
      held.description !== liveDescription ||
      held.action !== liveAction ||
      held.tone !== liveTone ||
      held.icon !== liveIcon)
  ) {
    setHeld({
      title: liveTitle,
      description: liveDescription,
      action: liveAction,
      tone: liveTone,
      icon: liveIcon,
    })
  }
  const title = shown ? liveTitle : held.title
  const description = shown ? liveDescription : held.description
  const action = shown ? liveAction : held.action
  const tone = shown ? liveTone : held.tone
  const icon = shown ? liveIcon : held.icon
  const fitHeight = useAlertHeight()
  useIsomorphicLayoutEffect(() => {
    const root = ref.current
    if (!root || CustomAlert || leaving) {
      fitHeight(CustomAlert ? null : root, leaving)
      return
    }
    if (layout === 'stacked') {
      root.removeAttribute('data-alert-reflow')
      fitHeight(root, false)
      return
    }
    const text = root.querySelector<HTMLElement>('[data-alert-text]')!
    const message = text.firstElementChild!
    // Measure the inline layout before paint, even after a previous reflow.
    // The same action stays mounted, including focus and local state.
    const update = (initial: boolean) => {
      const stacked = root.hasAttribute('data-alert-reflow')
      root.removeAttribute('data-alert-reflow')
      if (
        message.scrollWidth > message.clientWidth ||
        text.scrollWidth > text.clientWidth
      )
        root.setAttribute('data-alert-reflow', '')
      if (initial || stacked !== root.hasAttribute('data-alert-reflow'))
        fitHeight(root, false)
    }
    update(true)
    // Reflow changes the heights of the observed nodes. Avoid writing during delivery.
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => update(false))
    })
    observer.observe(root)
    observer.observe(text)
    for (const child of text.children) observer.observe(child)
    observer.observe(message.firstElementChild!)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [
    fitHeight,
    ref,
    mounted,
    CustomAlert,
    layout,
    leaving,
    title,
    description,
    action,
    icon,
    dismiss,
  ])
  const shownIcon =
    icon ??
    (tone === 'success' ? (
      <SuccessIcon data-icon="alertSuccess" width={16} height={16} />
    ) : tone === 'neutral' ? (
      <NeutralIcon data-icon="alertNeutral" width={16} height={16} />
    ) : tone === 'warning' ? (
      <WarningIcon data-icon="alertWarning" width={16} height={16} />
    ) : tone === 'error' ? (
      <ErrorIcon data-icon="loadFailed" width={16} height={16} />
    ) : undefined)
  const { ref: detailRef, tabIndex } = useClippedText<HTMLSpanElement>()
  if (!mounted) {
    // Ушедшая плашка не держит указатель и фокус до следующего показа.
    if (pointerInside || focusInside) {
      setPointerInside(false)
      setFocusInside(false)
    }
    return null
  }
  const descriptionText = description && (
    <span
      ref={layout === 'stacked' ? undefined : detailRef}
      tabIndex={layout === 'stacked' ? undefined : tabIndex}
      className={styles.description}
      data-alert-description=""
    >
      {description}
    </span>
  )
  return (
    <div
      ref={ref}
      role={ownerTitleId ? undefined : 'group'}
      data-qrl-ui={CustomAlert ? undefined : ''}
      aria-labelledby={ownerTitleId ? undefined : titleId}
      className={clsx(
        CustomAlert ? styles.custom : styles.alert,
        !CustomAlert && layout === 'stacked' && styles.stacked,
        className,
      )}
      data-leaving={leaving || undefined}
      data-tone={tone}
      onPointerEnter={(event: PointerEvent<HTMLDivElement>) => {
        setPointerInside(true)
        onPointerEnter?.(event)
      }}
      onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
        setPointerInside(false)
        onPointerLeave?.(event)
      }}
      onFocus={(event: FocusEvent<HTMLDivElement>) => {
        setFocusInside(true)
        onFocus?.(event)
      }}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocusInside(false)
        }
        onBlur?.(event)
      }}
      // Кнопка последнего вида уже ничего не значит: Enter на ней не повторяет действие.
      onClickCapture={
        leaving
          ? event => {
              event.preventDefault()
              event.stopPropagation()
            }
          : undefined
      }
      {...rest}
    >
      {CustomAlert ? (
        <AlertContext.Provider value={undefined}>
          {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль задаёт экземпляр таблицы. */}
          <CustomAlert
            titleId={titleId}
            title={title}
            description={description}
            tone={tone}
            icon={shownIcon}
            action={action}
            dismiss={dismiss}
            layout={layout}
          />
        </AlertContext.Provider>
      ) : (
        <>
          {shownIcon && (
            <span className={styles.icon} aria-hidden="true">
              {shownIcon}
            </span>
          )}
          <div className={styles.text} data-alert-text="">
            <div className={styles.message}>
              <span id={titleId} className={styles.title}>
                {title}
              </span>
              {descriptionText &&
                (layout === 'stacked' ? (
                  descriptionText
                ) : (
                  <Tooltip title={description} overflowOnly>
                    {descriptionText}
                  </Tooltip>
                ))}
            </div>
            {action && <div className={styles.action}>{action}</div>}
          </div>
          {dismiss && (
            // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
            <IconButton
              label={dismiss.label}
              shape="square"
              className={styles.dismiss}
              onClick={dismiss.onClick}
              data-alert-dismiss=""
            >
              <DismissIcon width={16} height={16} />
            </IconButton>
          )}
        </>
      )}
    </div>
  )
}
