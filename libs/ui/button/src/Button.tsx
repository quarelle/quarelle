import '../../theme/src/theme.css'
import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
  type RefAttributes,
  forwardRef,
} from 'react'

import { Button as BaseButton } from '@base-ui/react/button'
import clsx from 'clsx'

import { type ButtonTooltipProps, type ToneProps } from '../../icon-button/src'
import {
  hasContent,
  type InlineComposition,
} from '../../composition/src/composition'
import { Tooltip } from '../../tooltip/src'
import {
  type ButtonStatesProps,
  type ButtonAppearanceProps,
  useButtonStates,
} from '../../button-states/src'

import buttonStates from '../../button-states/src/appearance.module.css'
import styles from './Button.module.css'

// Соседние текстовые узлы объединяются в один flex-элемент без промежутка.
const addition = (node: ReactNode) =>
  hasContent(node) &&
  (typeof node === 'string' ||
    typeof node === 'number' ||
    typeof node === 'bigint') ? (
    <span className={styles.addition}>{node}</span>
  ) : (
    node
  )
/** @inline */
export interface ActionButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    InlineComposition,
    ButtonStatesProps,
    ButtonTooltipProps,
    ButtonAppearanceProps,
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
  /** Called when the button is activated. */
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick']

  href?: never
  /** Additional information on hover and focus. */
  tooltip?: ReactNode
  /**
   * Keeps the disabled button in the tab order.
   *
   * @defaultValue `tooltipWhenDisabled`
   */
  focusableWhenDisabled?: boolean
  /** Action label. */
  children: ReactNode
}
/**
 * A button with a label (ADR 0097) built on Base UI Button: a rounded square; size, icon, shape
 * and palette use the same tokens as `IconButton` (ADR 0098); a pending action shows a spinner,
 * like the kit's other buttons (ADR 0127, ADR 0136).
 */
const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(
  (
    {
      variant = 'outline',
      tone,
      start,
      end,
      tooltip,
      tooltipSide,
      tooltipWhenDisabled = false,
      className,
      disabled,
      focusableWhenDisabled,
      pending,
      children,
      ...rest
    },
    forwardedRef,
  ) => {
    const states = useButtonStates(forwardedRef, pending, rest)

    const button = (
      <BaseButton
        type="button"
        disabled={disabled}
        focusableWhenDisabled={focusableWhenDisabled || tooltipWhenDisabled}
        {...rest}
        {...states.buttonProps}
        data-variant={variant}
        data-tone={tone}
        data-with-start={hasContent(start) || undefined}
        data-with-end={hasContent(end) || undefined}
        data-qrl-ui=""
        className={clsx(
          'data-grid__button',
          buttonStates.appearance,
          styles.button,
          states.className,
          className,
        )}
      >
        {addition(start)}
        {hasContent(children) && <span>{children}</span>}
        {addition(end)}
        {states.indicator}
      </BaseButton>
    )

    // Обёртка — всегда: тултип появляется посреди жизни кнопки и не должен её перемонтировать
    // (без заголовка `Tooltip` рисует один триггер).
    return (
      <Tooltip
        interactive={false}
        title={tooltip}
        side={tooltipSide}
        disabled={(!!disabled && !tooltipWhenDisabled) || !!pending}
      >
        {button}
      </Tooltip>
    )
  },
)

ActionButton.displayName = 'ActionButton'
/** @inline */
export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  Pick<
    ActionButtonProps,
    | 'variant'
    | 'children'
    | 'start'
    | 'end'
    | 'tone'
    | 'tooltip'
    | 'tooltipSide'
  > & {
    /** Suggests downloading the file, optionally with a filename. */
    download?: AnchorHTMLAttributes<HTMLAnchorElement>['download']
    /** Where to open the link. */
    target?: AnchorHTMLAttributes<HTMLAnchorElement>['target']
    /** Relationship to the current page. */
    rel?: AnchorHTMLAttributes<HTMLAnchorElement>['rel']
    /** Handles a click on the link. */
    onClick?: AnchorHTMLAttributes<HTMLAnchorElement>['onClick']

    /** Destination URL. */
    href: string
  }
/** A button by default, or an anchor when href is a string. */
export type ButtonProps = ActionButtonProps | LinkProps

// Docgen keeps the first declaration of each shared attribute. Use the documented
// rel from LinkProps in place of the identical inherited HTML attribute.
type ButtonWithRef =
  | (Pick<LinkProps, 'rel'> &
      ActionButtonProps &
      RefAttributes<HTMLButtonElement>)
  | (LinkProps & RefAttributes<HTMLAnchorElement>)

const ButtonRoot = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps
>((props, ref) => {
  if (props.href === undefined) {
    return <ActionButton {...props} ref={ref as Ref<HTMLButtonElement>} />
  }
  const {
    variant = 'outline',
    tone,
    start,
    end,
    children,
    tooltip,
    tooltipSide,
    className,
    ...anchor
  } = props
  return (
    <Tooltip interactive={false} title={tooltip} side={tooltipSide}>
      <a
        {...anchor}
        ref={ref as Ref<HTMLAnchorElement>}
        data-qrl-ui=""
        className={clsx(
          'data-grid__button',
          buttonStates.appearance,
          styles.button,
          className,
        )}
        data-variant={variant}
        data-tone={tone}
        data-with-start={hasContent(start) || undefined}
        data-with-end={hasContent(end) || undefined}
      >
        {addition(start)}
        {children}
        {addition(end)}
      </a>
    </Tooltip>
  )
})
ButtonRoot.displayName = 'Button'
export const Button = ButtonRoot as (
  props: ButtonWithRef,
) => ReturnType<typeof ButtonRoot>
