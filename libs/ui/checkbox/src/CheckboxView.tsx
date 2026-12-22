/**
 * Вид флажка без поведения (ADR 0183, PK18; ADR 0172, DT18): значение булевой ячейки. Тот же вид,
 * что у `Checkbox`, но не нажимается и не в порядке фокуса; скринридеру — картинка с именем.
 * Отдельным модулем: ячейки грида рисуют его без Base UI `Checkbox`.
 */
import type { Ref } from 'react'
import clsx from 'clsx'

import { useUiIcons } from '../../icons/src/uiIcons'

import styles from './Checkbox.module.css'

export interface CheckboxViewProps {
  checked: boolean
  indeterminate?: boolean
  /** Значение для скринридера: «Да» или «Нет». */
  label?: string
  elementRef?: Ref<HTMLSpanElement>
  className?: string
}

export const CheckboxIcon = ({
  checked,
  indeterminate,
  animated,
}: Pick<CheckboxViewProps, 'checked' | 'indeterminate'> & {
  animated?: boolean
}) => {
  const {
    checkboxChecked: CheckedIcon,
    checkboxIndeterminate: IndeterminateIcon,
  } = useUiIcons()
  // В ячейках без редактирования рисуем только видимый знак. У контрола
  // оставляем оба для обратного перехода, имя получает текущий знак.
  const tick = checked && !indeterminate
  return (
    <>
      {(animated || tick) && (
        <CheckedIcon
          data-icon={tick ? 'checkboxChecked' : undefined}
          className={clsx(styles.icon, !tick && styles.hidden)}
        />
      )}
      {(animated || indeterminate) && (
        <IndeterminateIcon
          data-icon={indeterminate ? 'checkboxIndeterminate' : undefined}
          className={clsx(styles.icon, !indeterminate && styles.hidden)}
        />
      )}
    </>
  )
}

export const CheckboxView = ({
  checked,
  indeterminate,
  label,
  elementRef,
  className,
}: CheckboxViewProps) => (
  <span
    ref={elementRef}
    role="img"
    aria-label={label}
    data-checked={checked || undefined}
    data-indeterminate={indeterminate || undefined}
    data-readonly=""
    data-qrl-ui=""
    className={clsx('check-mark', styles.checkbox, className)}
  >
    <span className={styles.indicator}>
      <CheckboxIcon checked={checked} indeterminate={indeterminate} />
    </span>
  </span>
)
