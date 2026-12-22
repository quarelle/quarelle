import '../../theme/src/theme.css'
import {
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
  forwardRef,
  useContext,
} from 'react'

import { Button as BaseButton } from '@base-ui/react/button'
import clsx from 'clsx'

import { Bubble } from '../../bubble/src'
import { Tooltip, type TooltipSide } from '../../tooltip/src'
import {
  type ButtonStatesProps,
  type ButtonAppearanceProps,
  useButtonStates,
} from '../../button-states/src'
import { useActiveNameCheck } from './useActiveNameCheck'
import { useBubbleLook } from './bubbleLook'
import { TooltipPlacementContext } from '../../tooltip/src/placement'
import { RevealedIcon } from './iconReveal'
import buttonStates from '../../button-states/src/appearance.module.css'
import ringStyles from '../../ring-states/src/ringStates.module.css'

import styles from './IconButton.module.css'

const iconButtonClass = clsx(
  'data-grid__icon-button',
  buttonStates.appearance,
  styles.iconButton,
)
const simpleIconButtonClass = clsx(iconButtonClass, ringStyles.ring)

export interface ButtonTooltipProps {
  /** Tooltip side. */
  tooltipSide?: TooltipSide
  /**
   * Tooltip on a disabled button too: it stays in the focus order and under the pointer
   * (`aria-disabled`), presses don't go through.
   */
  tooltipWhenDisabled?: boolean
}

/** Action tone (ADR 0206): `danger` — the action irreversibly loses user data. */
export interface ToneProps {
  tone?: 'danger'
}

/**
 * Shared props of the kit's derived buttons (ADR 0128): busy state,
 * the disabled tooltip and the tone — as in the base.
 */
export interface DerivedButtonProps extends ButtonStatesProps, ToneProps {
  disabled?: boolean
  tooltipWhenDisabled?: boolean
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  'data-testid'?: string
}

/**
 * Active state of a button (ADR 0129): icon color and a badge — a dot or a number. Only a button
 * that is passed `active` has the badge node.
 */
export interface ActiveProps {
  /** The action is on: a filter is set, columns are hidden, a mode is chosen. */
  active?: boolean
  /** A number in the badge instead of a dot — on an active button when `count` > 0. */
  count?: number
  /** Icon of the active button instead of the regular one; the badge stays. */
  activeIcon?: ReactNode
  /** `false` — no badge; the icon color stays. */
  indicator?: boolean
  /** Badge tone: `error` — the failure log's counter (ADR 0177, JR1). */
  indicatorTone?: 'active' | 'draft' | 'error'
  /**
   * Has something not applied (ADR 0178, §4): a dot in the unsaved color, the button is visible
   * without hover. With `active` the active state wins — the active dot.
   */
  draft?: boolean
}

export interface IconButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStatesProps,
    ButtonTooltipProps,
    ButtonAppearanceProps,
    ActiveProps,
    ToneProps {
  /** Accessible name of the button. */
  label?: string
  /** Button tooltip; its accessible name by default. */
  tooltip?: string
  /** Shape: `circle` (header, cell and row buttons), `square` — a rounded square (panels). */
  shape?: 'circle' | 'square'
  /** Compact and xs share a 24 px target. The xs surface is 20 px with a 12 px icon. */
  size?: 'default' | 'compact' | 'xs'
  /** A disabled button stays in the focus order (`aria-disabled`) — Base UI Button. */
  focusableWhenDisabled?: boolean
  /** A custom element instead of the button (for example `<Popover.Trigger />`) — a Base UI render prop. */
  render?: ReactElement
  /** Class applied in the disabled state */
  disabledClassName?: string
  children?: ReactNode
}

/** Действие, состояние которого показывает сам владелец кнопки (ADR 0177). */
export const SimpleIconButton = ({
  label,
  onClick,
  children,
}: Pick<IconButtonProps, 'label' | 'onClick' | 'children'>) => {
  const hint = useContext(TooltipPlacementContext)
  const button = (
    <BaseButton
      type="button"
      aria-label={label}
      data-variant="ghost"
      data-shape="circle"
      onClick={onClick}
      data-qrl-ui=""
      className={simpleIconButtonClass}
    >
      <RevealedIcon always={false} holding={false}>
        {children}
      </RevealedIcon>
    </BaseButton>
  )
  return label ? (
    <Tooltip
      interactive={hint?.interactive ?? false}
      side={hint?.side}
      onOpenChange={hint?.onOpenChange}
      title={label}
      longPress
    >
      {button}
    </Tooltip>
  ) : (
    button
  )
}

/**
 * The kit's icon button (ADR 0098) built on Base UI Button: default side `--qrl-comp-button-size`, icon
 * `--qrl-comp-button-icon-size` (suffixes `-compact` and `-xs` for smaller buttons),
 * shape `circle` or `square`, palette shared with `Button`;
 * `label` is the accessible name and the tooltip. Derived buttons are built from it.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      label,
      tooltip,
      tooltipSide,
      tooltipWhenDisabled = false,
      variant = 'ghost',
      shape = 'circle',
      size = 'default',
      active,
      count,
      activeIcon,
      indicator = true,
      indicatorTone = 'active',
      draft,
      tone,
      className,
      disabledClassName,
      disabled,
      focusableWhenDisabled,
      pending,
      children,
      ...rest
    },
    forwardedRef,
  ) => {
    const states = useButtonStates(forwardedRef, pending, rest)
    const guard =
      rest.render && (pending || disabled) ? guardTrigger(rest) : undefined
    const placement = useContext(TooltipPlacementContext)
    const accessibleName = rest['aria-label'] ?? label
    const ownState =
      rest['aria-pressed'] !== undefined ||
      rest['aria-expanded'] !== undefined ||
      rest['aria-checked'] !== undefined
    useActiveNameCheck(active, accessibleName, ownState)
    const expanded =
      rest['aria-expanded'] === true || rest['aria-expanded'] === 'true'
    // Своё состояние кнопки видно и без наведения — значок при нём есть (ADR 0149, §4).
    const ownStateShown = !!active || !!draft || !!states.indicator

    // Неприменённое без включённого — точка несохранённого; включённое главнее.
    const drafted = !active && !!draft
    const {
      ref: bubbleRef,
      count: bubbleCount,
      tone: bubbleTone,
      shown: bubbleShown,
    } = useBubbleLook(
      {
        count: drafted || !count ? 0 : count,
        tone: drafted ? 'draft' : indicatorTone,
      },
      (!!active || !!draft) && indicator && !states.active,
    )

    const icon = active && activeIcon !== undefined ? activeIcon : children
    const button = (
      <BaseButton
        type="button"
        disabled={disabled}
        focusableWhenDisabled={focusableWhenDisabled || tooltipWhenDisabled}
        {...rest}
        aria-label={accessibleName}
        {...states.buttonProps}
        {...guard}
        data-variant={variant}
        data-shape={shape}
        data-size={size === 'default' ? undefined : size}
        data-active={active || undefined}
        data-draft={draft || undefined}
        data-tone={tone}
        data-qrl-ui=""
        className={clsx(
          iconButtonClass,
          states.className,
          className,
          disabled && disabledClassName,
        )}
      >
        <RevealedIcon always={ownStateShown} holding={expanded}>
          {typeof icon === 'string' ||
          typeof icon === 'number' ||
          typeof icon === 'bigint' ? (
            <span>{icon}</span>
          ) : (
            icon
          )}
        </RevealedIcon>
        {(active !== undefined || draft !== undefined) && (
          <Bubble
            ref={bubbleRef}
            {...(bubbleCount
              ? { size: 'sm' as const, children: bubbleCount }
              : { size: 'dot' as const })}
            tone={bubbleTone}
            className={styles.indicator}
            data-active-indicator=""
            data-count={bubbleCount || undefined}
            data-shown={bubbleShown}
            aria-hidden
          />
        )}
        {states.indicator}
      </BaseButton>
    )

    // Без подписи тултипа нет — и обёртки тоже: кнопок в гриде много. Занятая кнопка тултип
    // не показывает.
    return (
      <Tooltip
        interactive={placement?.interactive ?? !!placement}
        onOpenChange={placement?.onOpenChange}
        title={tooltip ?? label}
        side={tooltipSide ?? placement?.side}
        alignOffset={tooltipSide ? undefined : placement?.alignOffset}
        longPress
        disabled={
          (!!disabled && !tooltipWhenDisabled) ||
          !!pending ||
          (!!placement && !!rest['aria-haspopup'] && expanded)
        }
      >
        {button}
      </Tooltip>
    )
  },
)

IconButton.displayName = 'IconButton'

// Вложенный Trigger добавляет свои обработчики после BaseButton.
// Останавливаем активацию до них, сохраняя фокус мышью, Tab и Escape.
function guardTrigger(
  props: ButtonHTMLAttributes<HTMLButtonElement>,
): ButtonHTMLAttributes<HTMLButtonElement> {
  const block = (event: SyntheticEvent) => event.stopPropagation()
  return {
    onPointerDownCapture(event) {
      props.onPointerDownCapture?.(event)
      block(event)
    },
    onMouseDownCapture(event) {
      props.onMouseDownCapture?.(event)
      block(event)
    },
    onClickCapture(event) {
      props.onClickCapture?.(event)
      event.preventDefault()
      block(event)
    },
    onKeyDownCapture(event) {
      props.onKeyDownCapture?.(event)
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key))
        block(event)
    },
  }
}
