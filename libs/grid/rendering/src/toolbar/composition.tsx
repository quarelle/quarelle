import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type KeyboardEvent,
} from 'react'
import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import clsx from 'clsx'
import { ToolbarBindingsContext } from '../../../engine/src/panels/panelContext'
import { useLocalization } from '../../../engine/src/localization'
import styles from './Toolbar.module.css'

function handleEdgeKeys(event: KeyboardEvent<HTMLDivElement>) {
  if (event.defaultPrevented || (event.key !== 'Home' && event.key !== 'End'))
    return
  const target = event.target
  if (
    !(target instanceof HTMLElement) ||
    target.closest('[role="toolbar"]') !== event.currentTarget ||
    target.closest(
      'input,textarea,[contenteditable="true"],[role="textbox"],[role="combobox"]',
    )
  )
    return
  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('button,a[href],input'),
  ).filter(
    item =>
      !item.matches(':disabled') &&
      item.getClientRects().length &&
      item.closest('[role="toolbar"]') === event.currentTarget,
  )
  const next = event.key === 'Home' ? items[0] : items.at(-1)
  if (next) {
    event.preventDefault()
    next.focus()
  }
}

type RootProps = ComponentPropsWithoutRef<'div'>
type ControlProps<Tag extends 'button' | 'input' | 'a'> =
  ComponentPropsWithoutRef<Tag> & { render?: ReactElement }
const Root = forwardRef<HTMLDivElement, RootProps>(
  ({ className, onKeyDown, ...props }, ref) => {
    const labels = useLocalization()
    return (
      <ToolbarBindingsContext.Provider value={true}>
        <BaseToolbar.Root
          aria-label={labels.toolbar}
          loopFocus
          data-testid="data-grid-toolbar"
          {...props}
          ref={ref}
          className={clsx(styles.toolbar, className)}
          onKeyDown={event => {
            onKeyDown?.(event)
            handleEdgeKeys(event)
          }}
        />
      </ToolbarBindingsContext.Provider>
    )
  },
)
const Group = forwardRef<HTMLDivElement, RootProps>(
  ({ className, ...props }, ref) => (
    <BaseToolbar.Group
      {...props}
      ref={ref}
      className={clsx(styles.toolbar__group, className)}
    />
  ),
)
const Separator = () => (
  <BaseToolbar.Separator
    orientation="vertical"
    className={styles.toolbar__separator}
  />
)
const Button = forwardRef<HTMLButtonElement, ControlProps<'button'>>(
  (props, ref) => <BaseToolbar.Button {...props} ref={ref} />,
)
const Link = forwardRef<HTMLAnchorElement, ControlProps<'a'>>((props, ref) => (
  <BaseToolbar.Link {...props} ref={ref} />
))
const Input = forwardRef<
  HTMLInputElement,
  Omit<ControlProps<'input'>, 'children'>
>((props, ref) => <BaseToolbar.Input {...props} ref={ref} />)
Root.displayName = 'Toolbar'
Group.displayName = 'Toolbar.Group'
Button.displayName = 'Toolbar.Button'
Input.displayName = 'Toolbar.Input'
Link.displayName = 'Toolbar.Link'

/** Grid toolbar with one tab stop. Return it from the DataGrid toolbar component. */
export const Toolbar = /* @__PURE__ */ Object.assign(Root, {
  Group,
  Separator,
  Button,
  Input,
  Link,
})
