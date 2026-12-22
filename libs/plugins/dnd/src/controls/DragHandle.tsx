/**
 * Ручка перетаскивания строки и колонки — вид (ADR 0168, §1): компактная квадратная кнопка
 * кита со значком перетаскивания. Захват, жесты и меню ручки даёт модель в `shared/dnd`.
 */
import { GripVertical } from 'lucide-react'
import { useRoleComponent } from '../../../../ui/roles/src/useRoleComponent'
import { IconButtonContext } from '../../../../ui/icon-button/src/IconButtonContext'
import { forwardRef, type ReactNode } from 'react'

import clsx from 'clsx'

import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import {
  IconButton as BuiltinIconButton,
  type IconButtonProps,
} from '../../../../ui/icon-button/src'
import { HiddenButtonContext } from '../../../../ui/icon-button/src/iconReveal'

import styles from './DragHandle.module.css'
import '../../../../grid/rendering/src/controls/cellControls/buttonVisibility.css'

export interface DragHandleProps extends Omit<
  IconButtonProps,
  'shape' | 'size' | 'children'
> {
  kind: 'row' | 'column'
  /** Меню ручки — рядом с кнопкой, внутри её обёртки. */
  menu?: ReactNode
}

export const DragHandle = forwardRef<HTMLButtonElement, DragHandleProps>(
  ({ kind, menu, className, ...props }, ref) => {
    const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
    const { drag: DragIcon = GripVertical } = useIconOverrides()
    const button = (
      // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
      <IconButton
        ref={ref}
        shape="square"
        size="compact"
        className={clsx(styles.handle, 'drag__handler--column', className)}
        {...props}
      >
        {/* Строка раскрывает иконку прозрачностью, колонка — обёрткой по ширине. */}
        <DragIcon
          className={clsx(
            kind === 'row' && [
              'cell__button',
              'cell__button--hidden',
              'row__button',
              'row__button--hidden',
            ],
          )}
        />
      </IconButton>
    )
    return kind === 'row' ? (
      <>
        <HiddenButtonContext.Provider value>
          {button}
        </HiddenButtonContext.Provider>
        {menu}
      </>
    ) : (
      // Ручка колонки шириной 0 до наведения: раскрывается и сдвигает подпись (ADR 0114).
      // Меню — внутри обёртки: служебные узлы портала не встают в ряд заголовка.
      <div
        className={clsx(
          'cell__button',
          'cell__button--hidden',
          styles.columnHandle,
        )}
      >
        {button}
        {menu}
      </div>
    )
  },
)

DragHandle.displayName = 'DragHandle'
