import { useUiComponent } from '../components'
import {
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
  forwardRef,
} from 'react'

import { useToolbarBindings } from '../../../../engine/src/panels/panelContext'
import { Toolbar } from '@base-ui/react/toolbar'

import {
  IconButton as BuiltinIconButton,
  type ActiveProps,
  type DerivedButtonProps,
} from '../../../../../ui/icon-button/src'

export interface ToolbarButtonProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    DerivedButtonProps,
    ActiveProps {
  /** Accessible name of the button. */
  label: string
  /** Button tooltip; its accessible name by default. */
  tooltip?: string
  icon: ReactNode
  /** Trigger of a popup (for example `<Popover.Trigger />`) — a Base UI render prop. */
  render?: ReactElement
}

/**
 * A top toolbar button (ADR 0035): the kit's icon button (ADR 0098) with a tooltip and Base UI
 * Toolbar roving focus. Outside a toolbar it keeps native button navigation.
 */
export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  (
    {
      label,
      tooltip,
      icon,
      active,
      count,
      activeIcon,
      indicator,
      indicatorTone,
      className,
      pending,
      tooltipWhenDisabled,
      tone,
      onClick,
      render,
      ...rest
    },
    forwardedRef,
  ) => {
    const IconButton = useUiComponent('ToolbarButton', BuiltinIconButton)
    const inToolbar = useToolbarBindings()
    const props = {
      label,
      tooltip,
      shape: 'square' as const,
      active,
      count,
      activeIcon,
      indicator,
      indicatorTone,
      pending,
      tooltipWhenDisabled,
      tone,
      onClick,
      className,
      render,
    }
    if (!inToolbar) {
      // eslint-disable-next-line react-hooks/static-components -- ADR 0243: адаптер экземпляра.
      return (
        <IconButton {...rest} {...props} ref={forwardedRef}>
          {icon}
        </IconButton>
      )
    }
    return (
      <Toolbar.Button
        {...rest}
        ref={forwardedRef}
        render={
          // eslint-disable-next-line react-hooks/static-components -- ADR 0243: адаптер экземпляра.
          <IconButton {...props} />
        }
      >
        {icon}
      </Toolbar.Button>
    )
  },
)

ToolbarButton.displayName = 'ToolbarButton'
