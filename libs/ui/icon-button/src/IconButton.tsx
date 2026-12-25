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
  /**
   * Preferred tooltip side. Use top, right, bottom or left.
   *
   * @defaultValue `'top'`
   */
  tooltipSide?: TooltipSide
  /**
   * Enables the tooltip and keyboard focus when disabled.
   *
   * @defaultValue `false`
   */
  tooltipWhenDisabled?: boolean
}
/** Action tone (ADR 0206): `danger` — the action irreversibly loses user data. */
export interface ToneProps {
  /** Use danger for actions that permanently discard data. */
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
  /**
   * Marks an active mode.
   *
   * @defaultValue `false`
   */
  active?: boolean
  /** Positive count in place of the active dot. */
  count?: number
  /**
   * Replaces the icon while active.
   *
   * @defaultValue `children`
   */
  activeIcon?: ReactNode
  /**
   * Shows the active indicator.
   *
   * @defaultValue `true`
   */
  indicator?: boolean
  /**
   * Tone of the active indicator.
   *
   * @defaultValue `'active'`
   */
  indicatorTone?: 'active' | 'draft' | 'error'
  /**
   * Marks unapplied changes. Active takes priority.
   *
   * @defaultValue `false`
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
  /**
   * Prevents activation.
   *
   * @defaultValue `false`
   */
  disabled?: ButtonHTMLAttributes<HTMLButtonElement>['disabled']
  /**
   * Button behavior in a form.
   *
   * @defaultValue `'button'`
   */
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type']
  /** Shows progress while keeping the button actionable. */
  'aria-busy'?: ButtonHTMLAttributes<HTMLButtonElement>['aria-busy']
  /**
   * Overrides the accessible name from label.
   *
   * @defaultValue `label`
   */
  'aria-label'?: ButtonHTMLAttributes<HTMLButtonElement>['aria-label']
  /** Called when the button is activated. */
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick']
  /**
   * Transparent, bordered or elevated appearance.
   *
   * @defaultValue `'ghost'`
   */
  variant?: ButtonAppearanceProps['variant']
  /**
   * Preferred tooltip side. Use top, right, bottom or left.
   *
   * @defaultValue Placement preference or top
   */
  tooltipSide?: ButtonTooltipProps['tooltipSide']

  /** Accessible name and fallback tooltip. */
  label?: string
  /**
   * Tooltip text. Supply the accessible name separately.
   *
   * @defaultValue `label`
   */
  tooltip?: string
  /**
   * Button shape.
   *
   * @defaultValue `'circle'`
   */
  shape?: 'circle' | 'square'
  /**
   * Button and icon size.
   *
   * @defaultValue `'default'`
   */
  size?: 'default' | 'compact' | 'xs'
  /**
   * Keeps the disabled button in the tab order.
   *
   * @defaultValue `tooltipWhenDisabled`
   */
  focusableWhenDisabled?: boolean
  /** Replaces the root element. Forward its attributes and ref. */
  render?: ReactElement
  /** Additional class when disabled. */
  disabledClassName?: string
  /** Action icon. */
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
