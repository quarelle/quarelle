import '../../../theme/src/theme.css'
import type {
  NavigationItemRoleProps,
  NavigationItemProps,
} from './navigationItemProps'
import { optionalContent } from '../../../composition/src/composition'
import { createElement } from 'react'
import clsx from 'clsx'
import { useRoleComponent } from '../../../roles/src/useRoleComponent'
import { NavigationItemContext } from './NavigationItemContext'
import { useUiIcons } from '../../../icons/src/uiIcons'
import { Tooltip } from '../../../tooltip/src'
import { useClippedText } from '../../../tooltip/src/useClippedText'
import { PopupItem, PopupItemMark } from '../items/PopupItem'
import styles from './PopupNavItem.module.css'

export type {
  NavigationItemRoleProps,
  NavigationItemProps,
} from './navigationItemProps'

/** A single panel destination. Its owner controls the active level. */
export const NavigationItem = (props: NavigationItemProps) => {
  return (
    <NavigationRow {...props} data-qrl-ui="" className={styles.standalone} />
  )
}

function NavigationRow(props: NavigationItemRoleProps) {
  const {
    start,
    title,
    description,
    value,
    disabled = false,
    direction = 'forward',
    wrap = true,
    onAction,
    className,
    children,
    reserveArrow,
    ...rest
  } = props
  const { menuBack: Back } = useUiIcons()
  const enabled = !!onAction && !disabled
  const back = enabled && direction === 'back'
  const { ref: valueRef, tabIndex, clipped } = useClippedText<HTMLSpanElement>()
  return (
    <Tooltip title={value} disabled={!clipped} longPress>
      <PopupItem
        {...rest}
        tabIndex={onAction || value === undefined ? undefined : tabIndex}
        wrap={wrap}
        render={onAction ? <button type="button" /> : undefined}
        className={clsx(styles.nav, className)}
        icon={
          back ? (
            <>
              <Back width={16} height={16} />
              {start}
            </>
          ) : (
            optionalContent(start)
          )
        }
        label={title}
        caption={description}
        aria-disabled={onAction && disabled ? true : undefined}
        data-disabled={onAction && disabled ? true : undefined}
        data-popup-nav-item={onAction ? '' : undefined}
        onClick={enabled ? onAction : undefined}
        end={
          (enabled && !back) || reserveArrow ? (
            <PopupItemMark status={enabled && !back ? 'submenu' : undefined} />
          ) : undefined
        }
      >
        {value !== undefined && (
          <span ref={valueRef} className={styles.value} data-popup-nav-value="">
            <span className={styles.valueText}>{value}</span>
          </span>
        )}
        {children}
      </PopupItem>
    </Tooltip>
  )
}

export function PopupNavItem(props: NavigationItemRoleProps) {
  const Item = useRoleComponent(NavigationItemContext, NavigationRow)
  return createElement(Item, { wrap: false, ...props })
}
