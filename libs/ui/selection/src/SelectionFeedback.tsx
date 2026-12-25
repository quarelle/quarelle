import * as copy from '../../locale/src/messages'
import {
  uiText,
  useUiLocale,
  isRussian,
} from '../../locale/src/UiLocaleProvider'
import clsx from 'clsx'
import { useId } from 'react'
import type { Limits } from '../../selection-model/src'
import hidden from '../../styles/src/visuallyHidden.module.css'
import layout from '../../field/src/layout/FieldLayout.module.css'
import styles from './SelectionFeedback.module.css'

export function selectionMessage(id: string, text: string, invalid: boolean) {
  return (
    <div
      className={clsx(styles.hint, invalid && styles.error)}
      id={id}
      role={invalid ? 'alert' : 'status'}
    >
      {text}
    </div>
  )
}

export function useSelectionFeedback(
  props: Limits & { lang?: string; 'aria-describedby'?: string },
  model: { min: number; count: number; error: 'minimum' | 'maximum' | null },
  touched: boolean,
  inactive = false,
) {
  const { lang } = props
  const id = useId()
  const { messages, locale } = useUiLocale()
  const ru = isRussian(lang ?? 'en')
  const { min } = model
  const issue = inactive ? null : model.error
  const invalid = issue === 'maximum' || (issue === 'minimum' && touched)
  const message =
    issue === 'maximum'
      ? (messages.tooManySelections ?? uiText(copy.tooManySelections, ru))
      : min === 1
        ? (messages.selectOne ?? uiText(copy.selectOne, ru))
        : (messages.selectMore?.({ count: min - model.count }) ??
          uiText(copy.selectMore, ru, { count: min - model.count }, locale))
  const maximum = props.maxSelected
  const counter =
    maximum !== undefined ? (
      <span className={layout.counter} id={id} role="status">
        <span className={hidden['visually-hidden']}>
          {messages.selectedCountLabel ?? uiText(copy.selectedCountLabel, ru)}
        </span>
        {uiText(
          copy.selectionCounter,
          ru,
          { count: model.count, maximum },
          locale,
        )}
      </span>
    ) : null
  const minimumHint =
    min > 0 && !counter
      ? (messages.minimumSelected?.({ count: min }) ??
        uiText(copy.minimumSelected, ru, { count: min }, locale))
      : null
  const description =
    [
      props['aria-describedby'],
      invalid ? id + '-error' : undefined,
      counter || (minimumHint && !invalid) ? id : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined
  const feedbackText = invalid ? message : (minimumHint ?? undefined)
  const feedback =
    feedbackText &&
    selectionMessage(invalid ? id + '-error' : id, feedbackText, invalid)
  return {
    counter,
    description,
    issue,
    message,
    invalid,
    feedback,
    feedbackText,
    footer: counter ? (
      <div className={styles.footer}>
        {counter}
        {feedback}
      </div>
    ) : (
      feedback
    ),
  }
}
