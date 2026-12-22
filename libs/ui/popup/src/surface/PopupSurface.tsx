/**
 * Поверхность поповера (ADR 0183, PK1): позиционер и попап любого примитива Base UI —
 * `Popover`, `Menu`, `Combobox`, `Select` — с темой портала, зазором до якоря и видом поверхности
 * (ADR 0017, PP1–PP6). Опции примитива задаются на его элементах, свой класс попапа — размеры.
 */
import { memo, type ReactElement, type ReactNode } from 'react'

import { useRender } from '@base-ui/react/use-render'
import clsx from 'clsx'

import {
  usePortalThemeClass,
  usePortalThemeData,
} from '../../../theme/src/portalTheme'
import { POPUP_SIDE_OFFSET } from './offset'

import styles from './Popup.module.css'

export interface PopupSurfaceProps {
  /** Позиционер примитива с его опциями: `<Menu.Positioner side="bottom" align="end" />`. */
  positioner: ReactElement
  /** Попап примитива с его опциями: `<Popover.Popup aria-label="…" />`. */
  popup: ReactElement
  /** Свой класс попапа: ширина и раскладка поверх поверхности. */
  className?: string
  children?: ReactNode
  /** При закрытии оставить последнее содержимое до размонтирования поповера. */
  open?: boolean
}

// Сброс поиска и виртуального окна не должен менять размер уходящей поверхности.
const PopupContent = memo(
  function PopupContent({ children }: { open: boolean; children: ReactNode }) {
    return <>{children}</>
  },
  (_, next) => !next.open,
)

export const PopupSurface = ({
  positioner,
  popup,
  className,
  children,
  open,
}: PopupSurfaceProps) => {
  const themeClass = usePortalThemeClass()
  const themeData = usePortalThemeData()
  const surface = useRender({
    render: popup,
    props: {
      style: themeData.style,
      className: clsx(themeClass, styles.popup, className),
      'data-popup-surface': '',
      children:
        open === undefined ? (
          children
        ) : (
          <PopupContent open={open}>{children}</PopupContent>
        ),
    },
  })
  return useRender({
    render: positioner,
    props: {
      ...themeData,
      sideOffset: POPUP_SIDE_OFFSET,
      className: clsx(themeClass, styles.positioner, styles.bounded),
      children: surface,
    },
  })
}
