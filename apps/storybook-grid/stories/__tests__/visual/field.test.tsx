import { createRef, useState } from 'react'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import '../../../../../libs/ui/theme/src/theme.css'
import { DATA_GRID_THEME_CLASS } from '../../../../../libs/grid/rendering/src/theme'
import { Button, Field, FieldError } from '@quarelle/ui'
import {
  SearchField,
  useSearchHint,
} from '../../../../../libs/ui/field/src/search/SearchField'

// Поле ввода кита и общий отступ контрола (ADR 0183, PK25).

const left = (el: Element) => el.getBoundingClientRect().left

/** Левый край текста поля: рамка и отступ от внешнего края. */
const fieldTextInset = (el: Element) => {
  const style = getComputedStyle(el)
  return parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft)
}

const labelLeft = (button: Element) => {
  const range = document.createRange()
  range.selectNodeContents(button.lastChild!)
  return range.getBoundingClientRect().left
}

describe('Поле ввода кита', () => {
  test('FLD4: смена дополнений сохраняет input, ref, фокус и выделение', async () => {
    const ref = createRef<HTMLInputElement>()
    const field = (unit?: string) => (
      <div className={DATA_GRID_THEME_CLASS} style={{ width: 260 }}>
        <Field
          ref={ref}
          render={<input />}
          aria-label="Quantity"
          defaultValue="1234"
          start={<svg width="16" />}
          end={unit}
        />
      </div>
    )
    const view = await render(field())
    const input = ref.current!
    input.focus()
    input.setSelectionRange(1, 3)
    const width = input.clientWidth
    await view.rerender(field('kilograms'))
    expect(ref.current).toBe(input)
    expect(document.activeElement).toBe(input)
    expect([input.selectionStart, input.selectionEnd]).toEqual([1, 3])
    expect(input.clientWidth).toBeLessThan(width)
    expect(input.getBoundingClientRect().right).toBeLessThanOrEqual(
      input.nextElementSibling!.getBoundingClientRect().left,
    )
    await view.rerender(field())
    expect(input.clientWidth).toBe(width)
    await view.unmount()
  })

  test('FLD5: кнопки в Field имеют собственную доступность', async () => {
    let calls = 0
    const action = <button onClick={() => calls++}>Help</button>
    const view = await render(
      <div className={DATA_GRID_THEME_CLASS}>
        <Field readOnly start={action} aria-label="Code" />
        <Field disabled end={action} aria-label="Name" />
      </div>,
    )
    for (const button of view.container.querySelectorAll('button'))
      await userEvent.click(button)
    expect(calls).toBe(2)
    await view.unmount()
  })

  test('FLD6: очистка возвращает фокус, подсказка доступна и при запрете ввода', async () => {
    let calls = 0
    function Example({ state, value }: { state: string; value: string }) {
      const hintProps = useSearchHint({ label: 'City', icon: <svg /> })
      return (
        <div className={DATA_GRID_THEME_CLASS}>
          <SearchField
            value={value}
            onChange={() => {}}
            aria-label="Search"
            disabled={state === 'disabled'}
            readOnly={state === 'readOnly'}
            clear={{ label: 'Clear', onClick: () => calls++ }}
            {...hintProps}
          />
        </div>
      )
    }
    const example = (
      state: 'disabled' | 'readOnly' | 'editable',
      value = 'Paris',
    ) => <Example state={state} value={value} />
    const view = await render(example('editable'))
    const input = view.container.querySelector('input')!
    await userEvent.click(view.getByRole('button', { name: 'Clear' }))
    expect(calls).toBe(1)
    expect(document.activeElement).toBe(input)
    await view.rerender(example('editable', ''))
    expect(document.activeElement).toBe(input)
    expect(view.container.querySelectorAll('button')).toHaveLength(1)
    for (const state of ['disabled', 'readOnly'] as const) {
      await view.rerender(example(state))
      expect(view.container.querySelectorAll('button')).toHaveLength(1)
      const hint = view.container.querySelector('button')!
      expect(hint.disabled).toBe(false)
      expect(hint.getAttribute('aria-label')).toBe('City')
      expect(
        document.getElementById(input.getAttribute('aria-describedby')!)
          ?.textContent,
      ).toBe('City')
    }
    await view.unmount()
  })

  test('PK25: текст поля, подпись кнопки, лупа поиска и иконка кнопки — на общем отступе контрола (8px) от внешнего края; текст поиска и подпись кнопки со значком — после значка и промежутка кнопки', async () => {
    const view = await render(
      <div className={DATA_GRID_THEME_CLASS} style={{ width: 260 }}>
        <Field aria-label="Plain" data-testid="plain" />
        <SearchField showIcon aria-label="Search" data-testid="search" />
        <Button data-testid="text">Reset</Button>
        <Button
          data-testid="icon"
          start={<svg data-testid="glyph" width={16} height={16} />}
        >
          Retry
        </Button>
      </div>,
    )
    const byId = (id: string) =>
      document.querySelector(`[data-testid="${id}"]`)!
    const plain = byId('plain')
    const search = byId('search')
    expect(fieldTextInset(plain)).toBe(8)
    expect(Math.round(labelLeft(byId('text')) - left(byId('text')))).toBe(8)
    const frame = search.closest('[data-field-frame]')!
    expect(left(frame.querySelector('[data-icon] svg')!) - left(frame)).toBe(8)
    expect(left(byId('glyph')) - left(byId('icon'))).toBe(8)
    // Лупа 16px и промежуток кнопки 6px — как иконка и подпись кнопки.
    expect(left(search) - left(frame) + fieldTextInset(search)).toBe(8 + 16 + 6)
    expect(Math.round(labelLeft(byId('icon')) - left(byId('icon')))).toBe(
      8 + 16 + 6,
    )
    await view.unmount()
  })
})

test('adding or removing the first slot preserves the native editor', async () => {
  const ref = createRef<HTMLInputElement>()
  const field = (slots: { start?: string; end?: string }) => (
    <Field ref={ref} render={<input />} aria-label="Amount" {...slots} />
  )
  const view = await render(field({}))
  const input = ref.current!
  await userEvent.fill(input, '1234')
  input.focus()
  input.setSelectionRange(1, 3)
  for (const slots of [{ end: 'kg' }, {}, { start: '$' }, {}]) {
    await view.rerender(field(slots))
    expect(ref.current).toBe(input)
    expect(input.value).toBe('1234')
    expect(document.activeElement).toBe(input)
    expect([input.selectionStart, input.selectionEnd]).toEqual([1, 3])
  }
})

test('compact errors use the available width in a block container', async () => {
  const view = await render(
    <div style={{ width: 110 }}>
      <FieldError compact>
        Choose a number between one and ninety-nine.
      </FieldError>
    </div>,
  )
  const error = view.container.querySelector<HTMLElement>('[data-compact]')!
  expect(error.clientWidth).toBe(110)
  expect(error.scrollWidth).toBeGreaterThan(error.clientWidth)
  expect(error.tabIndex).toBe(0)
})

test('compact errors track nested text changes without resizing', async () => {
  const message = 'Choose a number between one and ninety-nine.'
  function Child() {
    const [long, setLong] = useState(false)
    return (
      <span onClick={() => setLong(!long)}>{long ? message : 'Short'}</span>
    )
  }
  const view = await render(
    <div style={{ display: 'grid', width: 110 }}>
      <FieldError compact>
        <Child />
      </FieldError>
    </div>,
  )
  const error = view.container.querySelector<HTMLElement>('[data-compact]')!
  const child = error.querySelector('span')!
  expect(error.tabIndex).toBe(-1)
  await userEvent.click(child)
  await userEvent.unhover(child)
  await expect.poll(() => error.tabIndex).toBe(0)
  await userEvent.tab()
  expect(document.activeElement).toBe(error)
  const tooltip = () =>
    document.querySelector('[data-tooltip-popup]')?.textContent
  await expect.poll(tooltip).toBe(message)
  child.click()
  await expect.poll(() => error.tabIndex).toBe(-1)
  await expect.poll(tooltip).toBeUndefined()
})
