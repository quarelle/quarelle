import {
  createElement,
  forwardRef,
  useContext,
  type ComponentProps,
  type PropsWithChildren,
  type ReactNode,
} from 'react'
import { Menu as Base } from '@base-ui/react/menu'
import { useOptionalRoleComponent } from '../../../roles/src/useRoleComponent'
import { MenuSurfaceContext } from './MenuSurfaceContext'
import { MenuGroupLabelContext } from './MenuGroupLabelContext'
import {
  MenuItemContentContext,
  type MenuItemContentProps,
} from './MenuItemContentContext'
import { PopupSurface } from '../surface/PopupSurface'
import {
  PopupItem,
  type PopupItemProps,
  PopupItemMark,
} from '../items/PopupItem'
import { PopupGroup } from '../items/PopupGroup'
import styles from './ActionMenu.module.css'

export function MenuSurface({
  children,
  popupRef,
  contentOpen,
  anchor,
  ...popup
}: Omit<ComponentProps<typeof Base.Popup>, 'render'> & {
  children: ReactNode
  contentOpen?: boolean
  popupRef?: React.Ref<HTMLDivElement>
  anchor?: React.RefObject<HTMLElement | null>
}) {
  const Surface = useContext(MenuSurfaceContext)
  return (
    <PopupSurface
      open={contentOpen}
      positioner={
        <Base.Positioner
          anchor={anchor}
          side="bottom"
          align={anchor ? 'start' : 'end'}
        />
      }
      popup={
        <Base.Popup
          ref={popupRef}
          {...popup}
          render={Surface ? createElement(Surface) : undefined}
        />
      }
      className={styles.popup}
    >
      {children}
    </PopupSurface>
  )
}

export function MenuGroup({
  label,
  children,
  divided,
}: {
  label?: ReactNode
  children: ReactNode
  divided?: boolean
}) {
  const Label = useOptionalRoleComponent<PropsWithChildren>(
    MenuGroupLabelContext,
  )
  return (
    <PopupGroup
      render={<Base.Group />}
      label={Label && label != null ? createElement(Label, null, label) : label}
      labelRender={<Base.GroupLabel />}
      divided={divided}
    >
      {children}
    </PopupGroup>
  )
}

type RowProps = PopupItemProps & {
  markSelection?: boolean
  section?: boolean
} & Pick<MenuItemContentProps, 'kind' | 'checked' | 'disabled'>

export const MenuRow = forwardRef<HTMLElement, RowProps>(function MenuRow(
  {
    markSelection = true,
    section,
    kind = 'command',
    checked,
    disabled,
    icon,
    label,
    caption,
    hint,
    end,
    ...rest
  },
  ref,
) {
  const Content = useOptionalRoleComponent<MenuItemContentProps>(
    MenuItemContentContext,
  )
  const slots = {
    icon,
    label,
    caption,
    hint,
    end: section ? (
      <PopupItemMark status="submenu" />
    ) : checked === undefined || !markSelection ? (
      end
    ) : (
      <>
        {end}
        <PopupItemMark status={checked ? 'checked' : undefined} />
      </>
    ),
  }
  return (
    <PopupItem
      ref={ref}
      {...rest}
      {...slots}
      wrapContent={
        Content
          ? children => (
              <Content
                {...slots}
                kind={kind}
                checked={checked}
                disabled={disabled}
              >
                {children}
              </Content>
            )
          : undefined
      }
    />
  )
})
