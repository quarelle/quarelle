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
  /** Unique string identifying the selection. */
  value: V
  /** Visible segment content. */
  label: ReactNode
  /**
   * Prevents selecting this segment.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
}

export interface SegmentsProps<V extends string = string> {
  /** Value of the selected segment. */
  value: V
  /** Segments in display order. */
  options: SegmentOption<V>[]
  /** Receives the selected value. Update value in the application. */
  onValueChange: (value: V) => void
  /** Accessible name. */
  'aria-label'?: string
  /** IDs of elements that provide the accessible name. */
  'aria-labelledby'?: string
  /**
   * Prevents interaction.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
  /** CSS class for the root element. */
  className?: string
  /** Test ID of the group. */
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
