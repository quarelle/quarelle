import '../../theme/src/theme.css'
import { type CSSProperties, type ReactNode } from 'react'

import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import clsx from 'clsx'

import { useCheckInput } from '../../form/src/useCheckInput'
import { useRadioNavigation } from '../../radio/src/useRadioNavigation'
import { Tooltip } from '../../tooltip/src'

import styles from './Segments.module.css'

export interface SegmentOption<V extends string = string> {
  value: V
  label: ReactNode
  disabled?: boolean
}

export interface SegmentsProps<V extends string = string> {
  value: V
  options: SegmentOption<V>[]
  onValueChange: (value: V) => void
  /** Accessible name of the group: `aria-label` or the label's id in `aria-labelledby`. */
  'aria-label'?: string
  'aria-labelledby'?: string
  disabled?: boolean
  className?: string
  'data-testid'?: string
}

/**
 * Segments (ADR 0074): choosing one of a few short options — a track with a raised frame around
 * the selected one that moves to the new choice. Base UI `radiogroup` semantics: arrows move the
 * selection, Tab lands on the selected one.
 */
export const Segments = <V extends string>({
  value,
  options,
  onValueChange,
  disabled,
  className,
  ...rest
}: SegmentsProps<V>) => {
  const group = useRadioNavigation()
  const index = options.findIndex(option => option.value === value)
  return (
    <RadioGroup<V>
      ref={group}
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      data-qrl-ui=""
      className={clsx(styles.track, className)}
      style={{ '--_count': options.length, '--_index': index } as CSSProperties}
      {...rest}
    >
      {/* Рамка выбранного — одна на дорожку и ездит к выбранному сегменту (SG4). */}
      {index >= 0 && (
        <span
          className={styles.indicator}
          data-segments-indicator=""
          aria-hidden
        />
      )}
      {/* Обрезанная подпись — целиком в тултипе при наведении и фокусе (SG7). */}
      {options.map(option => (
        <Segment
          key={option.value}
          option={option}
          checked={value === option.value}
        />
      ))}
    </RadioGroup>
  )
}

function Segment({
  option,
  checked,
}: {
  option: SegmentOption
  checked: boolean
}) {
  const { inputRef } = useCheckInput(checked)
  return (
    <Tooltip title={option.label} overflowOnly>
      <Radio.Root
        inputRef={inputRef}
        value={option.value}
        disabled={option.disabled}
        className={styles.segment}
        data-value={option.value}
      >
        <span className={styles.label}>{option.label}</span>
      </Radio.Root>
    </Tooltip>
  )
}
