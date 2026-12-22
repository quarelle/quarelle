import type { Rejection } from './useNumericEdit'
import { maskitoTransform, type MaskitoOptions } from '@maskito/core'
import { maskitoNumber } from '@maskito/kit'
import { useMaskito } from '@maskito/react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import {
  useCallback,
  useMemo,
  type MutableRefObject,
  type ClipboardEvent,
} from 'react'

import {
  currencyLayout,
  percentLayout,
  unitLayout,
  type NumericLayout,
  type currencySettings,
} from './currency'
import type { NumericLocale } from './numericLimits'

const spaces = /[ \u00a0\u202f]/g
const markFor = (locale: NumericLocale) => (locale === 'ru-RU' ? ',' : '.')

function ungroup(text: string, locale: NumericLocale) {
  return locale === 'ru-RU'
    ? text.replace(spaces, '')
    : text.replaceAll(',', '')
}

// Проверяем исходный буфер до фильтрации и удаления переводов строк браузером.
function checkPaste(
  input: HTMLInputElement,
  data: string,
  locale: NumericLocale,
  layout?: NumericLayout,
) {
  const source = data.replace(/\r?\n$/, '')
  if (/[\t\r\n]/.test(source)) return 'cells'
  const text = layout?.pasted(source) ?? source
  if (layout && /[^\d+.,\- \u00a0\u202f]/.test(text))
    return layout.kind === 'percent' ? 'format' : layout.kind
  const grouped = ungroup(text, locale) !== text
  const start = input.selectionStart ?? 0
  const end = input.selectionEnd ?? 0
  const whole = start === 0 && end === input.value.length
  if ((grouped || text !== source) && !whole) return 'selection'
  const valid =
    locale === 'ru-RU'
      ? /^[+-]?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:,\d*)?$/.test(text)
      : /^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?$/.test(text)
  if (grouped && !valid) return 'format'
  const value = layout?.strip(input.value) ?? input.value
  const combined = ungroup(
    value.slice(0, layout?.offset(input.value, start) ?? start) +
      text +
      value.slice(layout?.offset(input.value, end) ?? end),
    locale,
  )
  if (
    !text ||
    !(locale === 'ru-RU' ? /^[+-]?\d*(?:,\d*)?$/ : /^[+-]?\d*(?:\.\d*)?$/).test(
      combined,
    )
  )
    return 'format'
}

function createMask(
  locale: NumericLocale,
  grouping: boolean,
  layout?: NumericLayout,
) {
  const decimalSeparator = markFor(locale)
  const group = locale === 'ru-RU' ? '\u00a0' : ','
  const kit = maskitoNumber({
    decimalSeparator,
    thousandSeparator: grouping ? group : '',
    decimalPseudoSeparators: [],
    minusSign: '-',
    maximumFractionDigits: Infinity,
  })
  // Маска отвечает за группы и каретку. Незавершённый или ошибочный ввод остаётся у поля.
  const options: MaskitoOptions = {
    mask: /^[\s\S]*$/,
    preprocessors: [
      ({ elementState, data }, action) => {
        if (!layout) return { elementState, data }
        const {
          value,
          selection: [a, b],
        } = elementState
        const bare = layout.strip(value)
        let from = layout.offset(value, a),
          to = layout.offset(value, b)
        if (a !== b && from === to) {
          if (action === 'deleteBackward') from = Math.max(0, from - 1)
          if (action === 'deleteForward') to = Math.min(bare.length, to + 1)
        }
        return {
          elementState: { value: bare, selection: [from, to] },
          data: action === 'insert' ? layout.pasted(data) : data,
        }
      },
      ({ elementState, data }, action) => {
        const {
          value,
          selection: [from, to],
        } = elementState
        if (action === 'insert')
          return {
            elementState,
            data: ungroup(data.replace(/\r?\n$/, ''), locale),
          }
        if (grouping && to === from + 1 && value[from] === group) {
          if (action === 'deleteBackward')
            return { elementState: { value, selection: [from - 1, to] } }
          if (action === 'deleteForward')
            return { elementState: { value, selection: [from, to + 1] } }
        }
        return { elementState, data }
      },
    ],
    postprocessors: [
      state => {
        const raw = ungroup(state.value, locale)
        if (
          !(
            locale === 'ru-RU' ? /^[+-]?\d+(?:,\d*)?$/ : /^[+-]?\d+(?:\.\d*)?$/
          ).test(raw)
        )
          return state
        const formatted = maskitoTransform(
          grouping ? state : { ...state, value: raw },
          kit,
        )
        return ungroup(formatted.value, locale) === raw.replace(/^\+/, '')
          ? formatted
          : state
      },
      state => {
        if (!layout) return state
        const value = layout.wrap(state.value)
        if (value === state.value) return state
        const sign = layout.signLength(state.value)
        const move = (i: number) => (i < sign ? i : i + layout.prefix.length)
        return {
          value,
          selection: [move(state.selection[0]), move(state.selection[1])],
        }
      },
    ],
  }
  return options
}

export function useNumericMask(
  inputRef: MutableRefObject<HTMLInputElement | null>,
  locale: NumericLocale,
  grouping: boolean,
  onRejected: (reason: Rejection) => void,
  awaitingSeparator: boolean,
  percent: boolean,
  unit: string | undefined,
  label: string | undefined,
  currency?: ReturnType<typeof currencySettings>,
) {
  const unitMask = useMemo(
    () => unitLayout(locale, unit, label),
    [locale, unit, label],
  )
  const layout = useMemo(
    () =>
      percent
        ? percentLayout(locale)
        : currency
          ? currencyLayout(locale, currency.code, currency.currencyDisplay)
          : (unitMask ?? undefined),
    [locale, currency, percent, unitMask],
  )
  const options = useMemo(
    () => createMask(locale, grouping, layout),
    [locale, grouping, layout],
  )
  const attach = useMaskito({ options })
  const ref = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      attach(node)
    },
    [attach, inputRef],
  )
  // The caret sits before a protected unit. Native scrolling stops at the caret.
  useIsomorphicLayoutEffect(() => {
    const node = inputRef.current
    if (!node || layout?.kind !== 'unit') return
    let frame = 0
    function reveal() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!node || !layout || node.selectionStart !== node.selectionEnd)
          return
        if (
          node.selectionEnd === layout.strip(node.value).length &&
          node.scrollWidth > node.clientWidth
        )
          node.scrollLeft = node.scrollWidth
      })
    }
    node.addEventListener('input', reveal)
    node.addEventListener('selectionchange', reveal)
    return () => {
      cancelAnimationFrame(frame)
      node.removeEventListener('input', reveal)
      node.removeEventListener('selectionchange', reveal)
    }
  }, [layout, inputRef])
  // В en-US введённая вручную запятая не должна превращать 1,23 в 123.
  useIsomorphicLayoutEffect(() => {
    const node = inputRef.current
    if (!node || locale !== 'en-US') return
    const beforeInput = (event: InputEvent) => {
      if (
        awaitingSeparator &&
        event.inputType === 'insertText' &&
        /^\d+$/.test(event.data ?? '') &&
        node.selectionStart === node.selectionEnd
      ) {
        event.preventDefault()
        return
      }
      if (event.inputType === 'insertText' && event.data === ',') {
        event.preventDefault()
        onRejected('separator')
      }
    }
    node.addEventListener('beforeinput', beforeInput, true)
    return () => node.removeEventListener('beforeinput', beforeInput, true)
  }, [locale, onRejected, awaitingSeparator, inputRef])
  const mark = markFor(locale)
  function format(value: string, minDigits = 0) {
    const [whole, fraction = ''] = value.split('.')
    const digits = fraction.padEnd(minDigits, '0')
    return maskitoTransform(whole + (digits ? mark + digits : ''), options)
  }
  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const issue = checkPaste(
      event.currentTarget,
      event.clipboardData.getData('text/plain'),
      locale,
      layout,
    )
    if (issue) {
      event.preventDefault()
      onRejected(issue)
    }
  }
  return {
    ref,
    onPaste,
    format,
    mark,
    layout,
    invalidUnit: unitMask === null,
    raw: (text: string) => ungroup(layout?.strip(text) ?? text, locale),
  }
}
