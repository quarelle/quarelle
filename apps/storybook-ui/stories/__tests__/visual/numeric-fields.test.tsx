import { composeKeys } from '../composition'
import { pasteText } from '../pasteText'
import { createRef, useState } from 'react'
import { composeStories } from '@storybook/react-vite'
import { afterEach, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { cleanup, render } from 'vitest-browser-react'
import * as numbers from '../../UI.NumberField.stories'
import * as decimals from '../../UI.DecimalField.stories'
import {
  NumberField,
  DecimalField,
  UiLocaleProvider,
  type NumericLocale,
  type NumberFieldProps,
} from '@quarelle/ui'
import { UiCanvas } from '../../../../../examples/storybook/shared/__mocks__/UiCanvas'

const numberStories = composeStories(numbers)
const decimalStories = composeStories(decimals)

// Exercise controlled updates with the same constraints on both value types.
// Keep the raw values visible to assertions even when the input contains an invalid draft.
function ControlledPair({
  numberLocale = 'ru-RU',
  min,
  max,
  step,
  ...format
}: Pick<
  NumberFieldProps,
  | 'min'
  | 'max'
  | 'step'
  | 'minFractionDigits'
  | 'maxFractionDigits'
  | 'useGrouping'
> & { numberLocale?: NumericLocale }) {
  const [count, setCount] = useState<number | null>(null)
  const [amount, setAmount] = useState<string | null>(null)
  const scale = format.maxFractionDigits
  return (
    <UiCanvas>
      <NumberField
        {...format}
        label="NumberField"
        locale={numberLocale}
        value={count}
        onValueChange={setCount}
        min={min}
        max={max}
        step={step ?? 1}
      />
      <output>
        <code>{JSON.stringify(count)}</code>
      </output>
      <DecimalField
        {...format}
        label="DecimalField"
        locale={numberLocale}
        value={amount}
        onValueChange={setAmount}
        min={min?.toString()}
        max={max?.toString()}
        step={
          step?.toString() ?? (scale === 0 ? '1' : scale === 1 ? '0.1' : '0.01')
        }
      />
      <output>
        <code>{JSON.stringify(amount)}</code>
      </output>
    </UiCanvas>
  )
}
afterEach(cleanup)

test.each(['number', 'decimal'])(
  '%s leaves editing keys to the IME',
  async kind => {
    const commit = vi.fn()
    const change = vi.fn()
    const common = {
      label: 'Count',
      onValueCommitted: commit,
      onValueChange: change,
    }
    const { container } = await render(
      kind === 'number' ? (
        <NumberField {...common} />
      ) : (
        <DecimalField {...common} />
      ),
    )
    const input = container.querySelector<HTMLInputElement>(
      'input:not([type=hidden])',
    )!
    await userEvent.fill(input, '12')
    const draft = input.value
    expect(draft).not.toBe('')
    change.mockClear()
    composeKeys(input, 'ArrowUp', 'ArrowDown', 'Enter', 'Escape')
    expect(input.value).toBe(draft)
    expect(change).not.toHaveBeenCalled()
    expect(commit).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    expect(commit).toHaveBeenCalledTimes(1)
  },
)

test('NUMF41: an initially visible error stays until the value is valid', async () => {
  const { container } = await render(
    <NumberField label="Count" defaultValue={1} min={10} />,
  )
  const input = container.querySelector<HTMLInputElement>(
    'input:not([type=hidden])',
  )!
  input.focus()
  input.select()
  await userEvent.keyboard('9')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  await userEvent.keyboard('0')
  expect(input.hasAttribute('aria-invalid')).toBe(false)
})

test('NUMF42: keep range errors through partial corrections until the first valid input', async () => {
  const { container } = await render(
    <div>
      <NumberField label="Number" min={10} defaultValue={15} required />
      <DecimalField label="Decimal" min="10" defaultValue="15" required />
    </div>,
  )
  const inputs = container.querySelectorAll<HTMLInputElement>(
    'input:not([type=hidden])',
  )
  expect(inputs).toHaveLength(2)
  for (const input of inputs) {
    const replace = async (text: string) => {
      input.focus()
      input.select()
      await userEvent.keyboard(text)
    }
    await replace('1')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    await userEvent.keyboard('{Enter}')
    const id = container.querySelector('[role=alert]')!.id
    await replace('2')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(id)
    expect(document.getElementById(id)?.textContent).toContain('10')
    await replace('{Backspace}')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(container.querySelector('[role=alert]')?.textContent).not.toContain(
      '10',
    )
    await replace('25')
    expect(input.validity.valid).toBe(true)
    expect(container.querySelector('[role=alert]')).toBeNull()
    expect(input.hasAttribute('aria-describedby')).toBe(false)
    await replace('1')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    await userEvent.keyboard('{Escape}')
  }
})

test('NUMF40: long labels wrap without widening numeric fields or changing their values', async () => {
  const label = 'Длинноенеразрывноеназваниеполяизсистемы'
  const { container } = await render(
    <UiCanvas>
      <div style={{ width: 184 }}>
        <NumberField label={label} defaultValue={123456789012345} />
        <DecimalField label={label} defaultValue="123456789012345.00" />
      </div>
    </UiCanvas>,
  )
  const labels = container.querySelectorAll('label')
  expect(labels).toHaveLength(2)
  for (const item of labels) {
    const root = item.parentElement!
    const host = root.parentElement!
    host.style.width = '184px'
    const input = root.querySelector('input')!
    const value = input.value
    const height = item.offsetHeight
    expect(root.scrollWidth).toBeLessThanOrEqual(184)
    expect(item.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      input.getBoundingClientRect().top,
    )
    host.style.width = '520px'
    expect(item.offsetHeight).toBeLessThan(height)
    expect(input.value).toBe(value)
  }
})

test('NUMF1: из пустого поля число и строка подтверждаются в своём типе и очищаются в null', async () => {
  const view = await render(<ControlledPair />)
  const outputs = view.container.querySelectorAll('output')
  for (const [index, name] of ['NumberField', 'DecimalField'].entries()) {
    const input = view.getByRole('textbox', { name })
    const result = outputs[index]!
    expect(result.querySelector('code')!.textContent).toBe('null')
    await userEvent.fill(input, '0,00')
    await userEvent.keyboard('{Enter}')
    expect(result.querySelector('code')!.textContent).toBe(
      index === 0 ? '0' : '"0.00"',
    )
    await userEvent.clear(input)
    await userEvent.keyboard('{Enter}')
    expect(result.querySelector('code')!.textContent).toBe('null')
  }
})

test('NUMF2: кнопка и стрелка сохраняют точные разряды и масштаб при переходе через ноль', async () => {
  const view = await render(
    <UiLocaleProvider locale="ru-RU">
      <decimalStories.DecimalFieldExactStep />
    </UiLocaleProvider>,
  )
  const field = view.getByRole('textbox')
  const input = view.container.querySelector('input')!
  const buttons = view.container.querySelectorAll('button')
  expect(Array.from(buttons, button => button.dataset.shape)).toEqual([
    'square',
    'square',
  ])
  const more = buttons[1]!
  await userEvent.click(more)
  expect(input.value).toBe('9\u00a0007\u00a0199\u00a0254\u00a0740\u00a0993,02')
  input.focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(input.value).toBe('9\u00a0007\u00a0199\u00a0254\u00a0740\u00a0993,01')
  await userEvent.fill(field, '-0,010')
  await userEvent.keyboard('{ArrowUp}')
  expect(input.value).toBe('0,000')
  await userEvent.keyboard('{ArrowUp}')
  expect(input.value).toBe('0,010')
})

test('NUMF3: черновик сохраняет локаль ввода до подтверждения, Esc возвращает исходное значение', async () => {
  const change = vi.fn()
  const example = (locale: NumericLocale) => (
    <UiCanvas>
      <DecimalField
        label="Amount"
        step="0.01"
        value="8.00"
        locale={locale}
        onValueChange={change}
      />
    </UiCanvas>
  )
  const view = await render(example('ru-RU'))
  const field = view.getByRole('textbox')
  const input = view.container.querySelector('input')!
  await userEvent.fill(field, '1,')
  expect(change).not.toHaveBeenCalled()
  await view.rerender(example('en-US'))
  expect(input.value).toBe('1,')
  await userEvent.keyboard('2{Enter}')
  expect(change).toHaveBeenCalledExactlyOnceWith('1.2')
  await userEvent.fill(field, '-')
  await userEvent.keyboard('{Escape}')
  expect(input.value).toBe('8.00')
  expect(change).toHaveBeenCalledTimes(1)
})

test('NUMF6: нулевой предел сохраняет дробь для исправления, подтверждает целые и проверяет шаг', async () => {
  const view = await render(<ControlledPair maxFractionDigits={0} />)
  const field = view.getByRole('textbox', { name: 'NumberField' })
  const input = field.element() as HTMLInputElement
  const result = view.container.querySelector('output code')!
  expect(input.inputMode).toBe('numeric')
  await userEvent.fill(field, '-2')
  await userEvent.keyboard('{Enter}{ArrowUp}')
  expect(result.textContent).toBe('-1')
  for (const fraction of ['12,5', '12.5', '0.0']) {
    await userEvent.fill(field, fraction)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    await userEvent.keyboard('{Enter}{ArrowDown}')
    await userEvent.click(view.container.querySelector('button')!)
    expect(input.value).toBe(fraction)
    expect(result.textContent).toBe('-1')
  }
  await userEvent.fill(field, '0')
  await userEvent.keyboard('{Enter}')
  expect(result.textContent).toBe('0')
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  await userEvent.fill(field, String(Number.MAX_SAFE_INTEGER))
  await userEvent.keyboard('{Enter}{ArrowUp}')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(result.textContent).toBe(String(Number.MAX_SAFE_INTEGER))
  await userEvent.clear(field)
  await userEvent.keyboard('{Enter}')
  expect(result.textContent).toBe('null')
  await userEvent.fill(
    view.getByRole('textbox', { name: 'DecimalField' }),
    '1,50',
  )
  await userEvent.keyboard('{Enter}')
  expect(view.container.querySelectorAll('output code')[1]?.textContent).toBe(
    'null',
  )
})

test('NUMF5: оба поля отклоняют буквы и смешанную вставку, объясняют ошибку в дроби', async () => {
  const view = await render(<ControlledPair />)
  for (const name of ['NumberField', 'DecimalField']) {
    const field = view.getByRole('textbox', { name })
    const input = field.element() as HTMLInputElement
    await userEvent.click(field)
    await userEvent.keyboard('a1b2c')
    expect(input.value).toBe('12')
    await userEvent.fill(field, '12abc34')
    expect(input.value).toBe('12')
    await userEvent.keyboard('{Enter}')
    expect(view.container.querySelector('[role=alert]')).toBeNull()
    await userEvent.fill(field, '1.')
    await userEvent.keyboard('{Enter}')
    expect(view.container.querySelector('[role=alert]')?.textContent).toContain(
      'Use “,” as the decimal separator.',
    )
    await userEvent.fill(field, '1,')
    await userEvent.keyboard('{Enter}')
    expect(view.container.querySelector('[role=alert]')?.textContent).toContain(
      'Enter digits after the decimal separator.',
    )
    await userEvent.keyboard('2{Enter}')
    expect(input.value).toBe('1,2')
    expect(view.container.querySelector('[role=alert]')).toBeNull()
  }
})

test('NUMF4: переход к кнопке не подтверждает ввод, выход проверяет ошибку без потери текста', async () => {
  const change = vi.fn()
  const view = await render(
    <UiCanvas>
      <DecimalField
        label="Amount"
        locale="ru-RU"
        value={null}
        onValueChange={change}
        step="0.01"
      />
      <button>Next</button>
    </UiCanvas>,
  )
  const input = view.container.querySelector('input')!
  const field = view.getByRole('textbox')
  await userEvent.fill(field, '1,')
  await userEvent.tab()
  expect(document.activeElement).toBe(view.container.querySelector('button'))
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  await userEvent.tab()
  await userEvent.tab()
  expect(change).not.toHaveBeenCalled()
  expect(input.value).toBe('1,')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(document.getElementById(input.getAttribute('aria-describedby')!)).toBe(
    view.container.querySelector('[role=alert]'),
  )
  await userEvent.fill(field, '1,20')
  await userEvent.keyboard('{Enter}')
  await userEvent.tab()
  await userEvent.tab()
  await userEvent.tab()
  expect(change).toHaveBeenCalledExactlyOnceWith('1.20')
  expect(input.hasAttribute('aria-invalid')).toBe(false)
})

test('NUMF7: диапазон проверяется при подтверждении, форма не отправляет старое значение', async () => {
  const submit = vi.fn()
  const view = await render(
    <form
      onSubmit={event => {
        event.preventDefault()
        submit()
      }}
    >
      <ControlledPair min={10} max={20} />
      <button type="submit">Submit</button>
    </form>,
  )
  const field = view.getByRole('textbox', { name: 'NumberField' })
  const input = field.element() as HTMLInputElement
  const output = view.container.querySelector('code')!
  await userEvent.fill(field, '1')
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  await userEvent.keyboard('5{Enter}')
  expect(output.textContent).toBe('15')
  await userEvent.fill(field, '25')
  await userEvent.click(view.getByRole('button', { name: 'Submit' }))
  expect(submit).not.toHaveBeenCalled()
  expect(input.value).toBe('25')
  expect(input.validity.valid).toBe(false)
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(view.container.querySelector('[role=alert]')?.textContent).toContain(
    '20',
  )
  expect(output.textContent).toBe('15')
  await userEvent.click(field)
  await userEvent.keyboard('{Escape}')
  expect(input.value).toBe('15')
  expect(input.validity.valid).toBe(true)
  await userEvent.clear(field)
  await userEvent.keyboard('{Enter}')
  expect(output.textContent).toBe('null')
  await userEvent.click(view.getByRole('button', { name: 'Submit' }))
  expect(submit).toHaveBeenCalledTimes(1)
})

test('NUMF8: шаг от введённого числа, последний неполный шаг, пустые поля и равные границы', async () => {
  const view = await render(<ControlledPair min={0} max={20} step={5} />)
  const field = view.getByRole('textbox', { name: 'NumberField' })
  const input = () => view.container.querySelector('input')!
  const more = () => view.container.querySelectorAll('button')[1]!
  await userEvent.fill(field, '12')
  await userEvent.keyboard('{Enter}{ArrowUp}')
  expect(input().value).toBe('17')
  await userEvent.click(more())
  expect(input().value).toBe('20')
  expect(more().matches(':disabled,[aria-disabled=true]')).toBe(true)
  await userEvent.click(field)
  await userEvent.keyboard('{ArrowUp}{ArrowDown}')
  expect(input().value).toBe('15')
  await userEvent.clear(field)
  await userEvent.keyboard('{Enter}')
  await view.rerender(<ControlledPair min={10} max={20} />)
  await userEvent.click(more())
  expect(input().value).toBe('10')
  await userEvent.clear(field)
  await userEvent.keyboard('{Enter}')
  await view.rerender(<ControlledPair min={-20} max={-10} />)
  await userEvent.click(view.container.querySelector('button')!)
  expect(input().value).toBe('-10')
  await userEvent.clear(field)
  await userEvent.keyboard('{Enter}')
  await view.rerender(<ControlledPair min={0} max={0} />)
  await userEvent.click(more())
  expect(input().value).toBe('0')
  expect(
    view.container.querySelectorAll(
      'button:disabled, button[aria-disabled=true]',
    ),
  ).toHaveLength(2)
})

test('NUMF9: проверка точности до преобразования сохраняет лишние нули и тип результата', async () => {
  const view = await render(
    <ControlledPair numberLocale="en-US" maxFractionDigits={2} />,
  )
  for (const [index, name] of ['NumberField', 'DecimalField'].entries()) {
    const field = view.getByRole('textbox', { name })
    const input = field.element() as HTMLInputElement
    const output = view.container.querySelectorAll('code')[index]!
    await userEvent.fill(field, '1.230')
    await userEvent.keyboard('{Enter}{ArrowUp}')
    expect(input.value).toBe('1.230')
    expect(output.textContent).toBe('null')
    expect(input.validationMessage).toContain('2')
    await userEvent.fill(field, '12.30')
    await userEvent.keyboard('{Enter}')
    expect(output.textContent).toBe(index === 0 ? '12.3' : '"12.30"')
  }
  await view.rerender(<ControlledPair maxFractionDigits={0} />)
  const decimal = view.getByRole('textbox', { name: 'DecimalField' })
  await userEvent.fill(decimal, '9007199254740993')
  await userEvent.keyboard('{ArrowUp}')
  expect((decimal.element() as HTMLInputElement).value).toBe(
    '9\u00a0007\u00a0199\u00a0254\u00a0740\u00a0994',
  )
})

test('NUMF10: точное сравнение границ, десятичный шаг и ошибки настроек', async () => {
  const view = await render(
    <UiCanvas>
      <DecimalField
        label="Amount"
        locale="ru-RU"
        defaultValue="9007199254740993.01"
        max="9007199254740993.02"
        step="0.01"
      />
    </UiCanvas>,
  )
  const input = view.container.querySelector('input')!
  const field = view.getByRole('textbox')
  await userEvent.fill(field, '9007199254740993,03')
  await userEvent.keyboard('{Enter}')
  expect(input.validationMessage).toContain('9007199254740993,02')
  await userEvent.fill(field, '9007199254740993,020')
  await userEvent.keyboard('{Enter}{ArrowUp}')
  expect(input.value).toBe('9\u00a0007\u00a0199\u00a0254\u00a0740\u00a0993,020')
  await view.rerender(<ControlledPair step={0.1} />)
  const number = view.getByRole('textbox', { name: 'NumberField' })
  await userEvent.fill(number, '0,2')
  await userEvent.keyboard('{ArrowUp}')
  expect((number.element() as HTMLInputElement).value).toBe('0,3')
  for (const args of [
    { min: 20, max: 10 },
    { step: 0 },
    { step: 0.1, maxFractionDigits: 0 },
  ]) {
    await view.rerender(<ControlledPair {...args} />)
    expect(view.container.querySelectorAll('[role=alert]')).toHaveLength(2)
  }
})

test('NUMF11: группировка при наборе, каретка и отмена правки', async () => {
  const view = await render(<ControlledPair />)
  const field = view.getByRole('textbox', { name: 'NumberField' })
  const input = field.element() as HTMLInputElement
  await userEvent.click(field)
  await userEvent.keyboard('1234')
  expect(input.value).toBe('1\u00a0234')
  expect(input.selectionStart).toBe(5)
  await userEvent.keyboard('{Control>}z{/Control}')
  expect(input.value).toBe('123')
  await userEvent.keyboard('{Control>}y{/Control}')
  expect(input.value).toBe('1\u00a0234')
  input.setSelectionRange(2, 2)
  await userEvent.keyboard('{Backspace}')
  expect(input.value).toBe('234')
  await userEvent.keyboard('{Escape}')
  await view.rerender(<ControlledPair useGrouping={false} />)
  await userEvent.fill(field, '1234567')
  expect(input.value).toBe('1234567')
})

test('NUMF12: проверка вставки до маски сохраняет значение и выделение', async () => {
  const view = await render(<ControlledPair />)
  const field = view.getByRole('textbox', { name: 'DecimalField' })
  const input = field.element() as HTMLInputElement
  await userEvent.fill(field, '87')
  await userEvent.keyboard('{Enter}')
  const paste = (text: string) => pasteText(input, text)
  input.select()
  for (const text of ['12abc34', '1 2', '12\n34', '12\t34', '1 23 456,00']) {
    expect(paste(text)).toBe(false)
    expect(input.value).toBe('87')
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 2])
  }
  for (const space of [' ', '\u00a0', '\u202f'])
    expect(paste('1' + space + '234,50\r\n')).toBe(true)
  await userEvent.keyboard('{Escape}')
  await view.rerender(<ControlledPair numberLocale="en-US" />)
  input.select()
  expect(paste('1,23')).toBe(false)
  expect(paste('1,234.50')).toBe(true)
  await userEvent.fill(field, '1')
  await userEvent.keyboard(',23{Enter}')
  expect(input.value).toBe('1')
  expect(input.validationMessage).toContain('.')
  await userEvent.keyboard('.23{Enter}')
  expect(input.value).toBe('1.23')
})

test('NUMF13: дополнение нулями не меняет точную сумму при фокусе и шаге', async () => {
  const view = await render(<ControlledPair minFractionDigits={2} step={0.1} />)
  const field = view.getByRole('textbox', { name: 'DecimalField' })
  const input = field.element() as HTMLInputElement
  const output = view.container.querySelectorAll('code')[1]!
  await userEvent.fill(field, '9007199254740993,5')
  await userEvent.keyboard('{Enter}')
  expect(input.value).toBe('9\u00a0007\u00a0199\u00a0254\u00a0740\u00a0993,50')
  await userEvent.click(view.getByRole('textbox', { name: 'NumberField' }))
  await userEvent.click(field)
  expect(output.textContent).toBe('"9007199254740993.5"')
  await userEvent.keyboard('{ArrowUp}')
  expect(output.textContent).toBe('"9007199254740993.6"')
  await userEvent.fill(field, '1234,')
  await userEvent.keyboard('{Enter}')
  expect(input.value).toBe('1\u00a0234,')
  expect(input.validity.valid).toBe(false)
})

test('NUMF14: активная локаль сохраняется до подтверждения сгруппированного числа', async () => {
  const view = await render(<ControlledPair />)
  const field = view.getByRole('textbox', { name: 'DecimalField' })
  const input = field.element() as HTMLInputElement
  await userEvent.fill(field, '1234,5')
  await view.rerender(<ControlledPair numberLocale="en-US" />)
  expect(input.value).toBe('1\u00a0234,5')
  await userEvent.keyboard('0{Enter}')
  expect(input.value).toBe('1,234.50')
  expect(view.container.querySelectorAll('code')[1]!.textContent).toBe(
    '"1234.50"',
  )
})

test('NUMF16: NumberField не округляет ввод или шаг с потерей значащих цифр', async () => {
  const view = await render(<ControlledPair />)
  const field = view.getByRole('textbox', { name: 'NumberField' })
  const input = field.element() as HTMLInputElement
  const output = view.container.querySelector('output code')!
  for (const value of ['0,100', '0,00000001', '-0,2', '9007199254740991']) {
    await userEvent.fill(field, value)
    await userEvent.keyboard('{Enter}')
    expect(output.textContent).toBe(String(Number(value.replace(',', '.'))))
    expect(input.validity.valid).toBe(true)
  }
  await userEvent.keyboard('{ArrowUp}')
  expect(input.validationMessage).toMatch(/точности|precision/)
  await view.rerender(<ControlledPair max={Number.MAX_SAFE_INTEGER} />)
  expect(input.validity.valid).toBe(true)
  await view.rerender(<ControlledPair />)
  for (const value of [
    '9007199254740993',
    '-9007199254740992',
    '0,10000000000000001',
    '0,' + '0'.repeat(325) + '1',
  ]) {
    await userEvent.fill(field, value)
    const draft = input.value
    await userEvent.keyboard('{Enter}')
    expect(input.validationMessage).toMatch(/точности|precision/)
    expect(input.value).toBe(draft)
    expect(output.textContent).toBe('9007199254740991')
  }
})

test('NUMF17: на последнем шаге фокус возвращается к полю', async () => {
  const view = await render(
    <>
      <numberStories.NumberFieldLimits />
      <decimalStories.DecimalFieldLimits />
    </>,
  )
  for (const input of Array.from(
    view.container.querySelectorAll('input'),
  ).slice(0, 2)) {
    input.focus()
    await userEvent.keyboard('{Tab}{Tab}{Enter}')
    expect(input.value).toBe('17')
    expect(document.activeElement?.tagName).toBe('BUTTON')
    await userEvent.keyboard('{Enter}')
    expect(input.value).toBe('20')
    expect(document.activeElement).toBe(input)
    await userEvent.keyboard('{Tab}{Enter}{Enter}{Enter}{Enter}')
    expect(input.value).toBe('0')
    expect(document.activeElement).toBe(input)
  }
})

test('NUMF18: матрицы помещаются в узкий холст и сохраняют столбцы на широком', async () => {
  for (const Story of [
    numberStories.NumberFieldVariants,
    decimalStories.DecimalFieldVariants,
    numberStories.NumberFieldFormatting,
    decimalStories.DecimalFieldFormatting,
    numberStories.NumberFieldLimits,
    decimalStories.DecimalFieldLimits,
    numberStories.NumberFieldPrecision,
    decimalStories.DecimalFieldPrecision,
  ]) {
    const example = (width: number) => (
      <div style={{ width }}>
        <Story />
      </div>
    )
    const view = await render(example(288))
    const host = view.container.firstElementChild!
    expect(host.querySelector('input')).not.toBeNull()
    expect(host.scrollWidth, Story.storyName).toBeLessThanOrEqual(
      host.clientWidth,
    )
    const grid = host.querySelector<HTMLElement>('[data-variant-grid]')
    if (grid) {
      const label = grid.firstElementChild!
      const input = grid.querySelector('input')!
      expect(grid.scrollWidth).toBeLessThanOrEqual(grid.clientWidth)
      expect(label.getBoundingClientRect().bottom).toBeLessThan(
        input.getBoundingClientRect().top,
      )
      await view.rerender(example(900))
      expect(label.getBoundingClientRect().right).toBeLessThan(
        input.getBoundingClientRect().left,
      )
    }
    await view.unmount()
  }
})

test('NUMF19: новые ограничения перепроверяют значение и черновик без сброса', async () => {
  const view = await render(<ControlledPair />)
  const fields = view.container.querySelectorAll('input')
  await userEvent.fill(fields[0]!, '15')
  await userEvent.keyboard('{Enter}')
  await userEvent.fill(fields[1]!, '12,50')
  await view.rerender(
    <ControlledPair max={10} step={2} maxFractionDigits={1} />,
  )
  expect(fields[0]!.value).toBe('15')
  expect(fields[1]!.value).toBe('12,50')
  expect(view.container.querySelectorAll('[role=alert]')).toHaveLength(2)
  expect(
    Array.from(view.container.querySelectorAll('code'), n => n.textContent),
  ).toEqual(['15', '"12.50"'])
  await view.rerender(
    <ControlledPair min={1} max={20} step={2} maxFractionDigits={2} />,
  )
  expect(view.container.querySelectorAll('[role=alert]')).toHaveLength(0)
  expect(document.activeElement).toBe(fields[1])
  await userEvent.keyboard('{ArrowUp}')
  expect(fields[1]!.value).toBe('14,50')
})

function eventExample(value: string | null = '10.00') {
  const change = vi.fn()
  const commit = vi.fn()
  const field = (current: string | null = value) => (
    <UiCanvas>
      <DecimalField
        label="Amount"
        locale="ru-RU"
        value={current}
        step="0.01"
        onValueChange={change}
        onValueCommitted={commit}
      />
      <button>Next</button>
    </UiCanvas>
  )
  return { change, commit, field }
}

test('Events показывает текущие и подтверждённые значения обоих полей', async () => {
  const view = await render(<numberStories.NumberFieldEvents />)
  const totals = () =>
    Array.from(view.container.querySelectorAll('output span'), el =>
      el.textContent!.replace(/[^0-9]/g, ''),
    )
  expect(totals()).toEqual(['200', '200'])
  await userEvent.fill(view.getByRole('textbox'), '12')
  expect(totals()).toEqual(['1200', '200'])
  await userEvent.keyboard('{Enter}')
  expect(totals()).toEqual(['1200', '1200'])
  await view.rerender(<decimalStories.DecimalFieldEvents />)
  const amount = view.container.querySelector('input')!
  const values = () =>
    Array.from(
      view.container.querySelectorAll('output code'),
      el => el.textContent,
    )
  const mark = amount.value.includes(',') ? ',' : '.'
  await userEvent.fill(amount, '14' + mark + '50')
  expect(values()).toEqual(['"14.50"', '"12.50"'])
  await userEvent.keyboard('{Escape}')
  expect(values()).toEqual(['"12.50"', '"12.50"'])
  await userEvent.clear(amount)
  expect(values()).toEqual(['null', '"12.50"'])
  await userEvent.keyboard('{Enter}')
  expect(values()).toEqual(['null', 'null'])
})

test('NUMF20: при вводе передаётся только допустимое новое значение', async () => {
  const { change, commit, field } = eventExample()
  const view = await render(field())
  const input = view.getByRole('textbox')
  await userEvent.clear(input)
  await userEvent.keyboard('12,')
  expect(change.mock.calls).toEqual([[null], ['1'], ['12']])
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('50')
  expect(change.mock.calls.slice(-2)).toEqual([['12.5'], ['12.50']])
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('12.50')
  expect(change).toHaveBeenCalledTimes(5)
  await view.rerender(field('12.50'))
  await userEvent.clear(input)
  await userEvent.keyboard('{Enter}')
  expect(commit).toHaveBeenLastCalledWith(null)
})

test('NUMF21: подтверждение один раз при выходе из группы или по Enter после шагов', async () => {
  const { field, change, commit } = eventExample()
  const view = await render(field())
  const input = view.getByRole('textbox')
  await userEvent.fill(input, '12,50')
  await view.rerender(field('12.50'))
  await userEvent.keyboard('{Tab}{Tab}')
  expect(commit).not.toHaveBeenCalled()
  await userEvent.tab()
  expect(commit).toHaveBeenCalledExactlyOnceWith('12.50')
  await userEvent.fill(input, '13')
  await view.rerender(field('13'))
  await userEvent.keyboard('{Enter}{Enter}{Tab}{Tab}{Tab}')
  expect(commit.mock.calls).toEqual([['12.50'], ['13']])
  await userEvent.click(view.container.querySelectorAll('button')[1]!)
  expect(change).toHaveBeenLastCalledWith('13.01')
  expect(commit).toHaveBeenCalledTimes(2)
  expect(document.activeElement).toBe(input.element())
  await view.rerender(field('13.01'))
  await userEvent.keyboard('{ArrowUp}{ArrowDown}')
  expect(commit).toHaveBeenCalledTimes(2)
  await userEvent.keyboard('{Enter}{Tab}{Tab}{Tab}')
  expect(commit.mock.calls).toEqual([['12.50'], ['13'], ['13.01']])
  await userEvent.click(input)
  await userEvent.keyboard('{Tab}{Enter}{Enter}')
  expect(change).toHaveBeenLastCalledWith('12.99')
  expect(commit).toHaveBeenCalledTimes(3)
  await userEvent.keyboard('{Tab}{Tab}')
  expect(commit.mock.calls).toEqual([['12.50'], ['13'], ['13.01'], ['12.99']])
})

test('NUMF22: Escape отменяет живое изменение, внешнее значение заменяет правку', async () => {
  const { field, change, commit } = eventExample(null)
  const view = await render(field())
  const input = view.getByRole('textbox')
  await userEvent.fill(input, '12')
  await view.rerender(field('12'))
  await userEvent.keyboard(',{Tab}{Escape}')
  expect(change.mock.calls).toEqual([['12'], [null]])
  await view.rerender(field(null))
  expect((input.element() as HTMLInputElement).value).toBe('')
  await userEvent.fill(input, '25')
  await view.rerender(field('25'))
  await userEvent.keyboard(',{Enter}')
  await view.rerender(field('42.00'))
  await userEvent.keyboard('{Escape}{Enter}')
  expect((input.element() as HTMLInputElement).value).toBe('42,00')
  expect(change).toHaveBeenCalledTimes(3)
  expect(commit).not.toHaveBeenCalled()
})

test('NUMF23: uncontrolled values, ref and canonical FormData preserve decimal scale', async () => {
  const ref = createRef<HTMLInputElement>()
  const change = vi.fn()
  const view = await render(
    <form>
      <NumberField
        name="count"
        aria-label="Count"
        locale="en-US"
        defaultValue={1234}
        ref={ref}
        onValueChange={change}
      />
      <DecimalField
        name="price"
        aria-label="Price"
        locale="ru-RU"
        defaultValue="9007199254740993.50"
      />
    </form>,
  )
  const form = view.container.querySelector('form')!
  const data = () => Object.fromEntries(new FormData(form))
  expect(ref.current).toBe(
    view.getByRole('textbox', { name: 'Count' }).element(),
  )
  expect(data()).toEqual({ count: '1234', price: '9007199254740993.50' })
  await userEvent.fill(ref.current!, '12.3')
  expect(data().count).toBe('12.3')
  await userEvent.keyboard('{Escape}')
  expect(change).toHaveBeenLastCalledWith(1234)
  expect(data().count).toBe('1234')
  const amount = view.getByRole('textbox', { name: 'Price' })
  await userEvent.fill(amount, '1,')
  expect(form.checkValidity()).toBe(false)
  await userEvent.keyboard('50{Enter}')
  expect(data().price).toBe('1.50')
  expect(form.checkValidity()).toBe(true)
})

test('NUMF24: readOnly and disabled lock changes, hidden stepper keeps keyboard and composition', async () => {
  const view = await render(
    <form>
      <NumberField
        label="Count"
        name="count"
        defaultValue={2}
        start="("
        end=")"
        showStepper={false}
        aria-describedby="hint"
        max={3}
      />
      <DecimalField label="Price" name="price" defaultValue="1.50" readOnly />
      <NumberField label="Locked" name="locked" disabled defaultValue={1} />
      <NumberField label="Required" required invalid showStepper={false} />
    </form>,
  )
  const fields = view.container.querySelectorAll<HTMLInputElement>(
    'input:not([type=hidden])',
  )
  expect(view.container.querySelectorAll('button')).toHaveLength(4)
  expect(view.container.querySelectorAll('button:disabled')).toHaveLength(4)
  expect(fields[0]!.parentElement!.textContent).toBe('()')
  fields[0]!.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(fields[0]!.value).toBe('3')
  await userEvent.fill(fields[0]!, '4')
  await userEvent.keyboard('{Enter}')
  expect(fields[0]!.getAttribute('aria-describedby')!.split(' ')).toHaveLength(
    2,
  )
  await userEvent.keyboard('{Escape}{Tab}{ArrowDown}')
  expect(document.activeElement).toBe(fields[1])
  expect(fields[1]!.value).toBe('1.50')
  await userEvent.tab()
  expect(document.activeElement).toBe(fields[3])
  expect(fields[3]!.validity.valueMissing).toBe(true)
  await userEvent.keyboard('{Enter}')
  expect(fields[3]!.validationMessage).toBe('Enter a number.')
  expect(view.container.querySelector('[role=alert]')?.textContent).toBe(
    'Enter a number.',
  )
  await userEvent.fill(fields[3]!, '1')
  expect(fields[3]!.validity.valid).toBe(true)
  expect(fields[3]!.getAttribute('aria-invalid')).toBe('true')
  expect(
    Object.fromEntries(new FormData(view.container.querySelector('form')!)),
  ).toEqual({ count: '2', price: '1.50' })
})

test('NUMF25: inherited language and explicit regional format are independent', async () => {
  const example = (lang: string) => (
    <div lang={lang}>
      <NumberField defaultValue={1234.5} label="A" />
      <DecimalField defaultValue="1234.50" locale="en-US" label="B" />
    </div>
  )
  const view = await render(example('ru'))
  const fields = view.container.querySelectorAll('input')
  expect(fields[0]!.value).toBe('1\u00a0234,5')
  expect(fields[1]!.value).toBe('1,234.50')
  await view.rerender(example('en'))
  await expect.poll(() => fields[0]!.value).toBe('1,234.5')
})

test('NUMF27: Escape отменяет всю серию шагов, включая достижение границы и пустой старт', async () => {
  const commit = vi.fn()
  const change = vi.fn()
  const view = await render(
    <UiCanvas>
      <NumberField
        label="Count"
        max={3}
        onValueCommitted={commit}
        onValueChange={change}
      />
      <DecimalField
        label="Amount"
        defaultValue="12.50"
        minFractionDigits={3}
        locale="en-US"
        onValueCommitted={commit}
        onValueChange={change}
      />
      <button>Next</button>
    </UiCanvas>,
  )
  const [count, amount] = view.container.querySelectorAll('input')
  const buttons = view.container.querySelectorAll('button')
  await userEvent.click(buttons[1]!)
  await userEvent.click(buttons[1]!)
  await userEvent.keyboard('{ArrowUp}')
  expect(count!.value).toBe('3')
  expect(document.activeElement).toBe(count)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(count!.value).toBe('')
  expect(change).toHaveBeenLastCalledWith(null)
  await userEvent.fill(amount!, '15')
  await userEvent.keyboard('{ArrowUp}{Tab}{Enter}{Escape}')
  expect(amount!.value).toBe('12.500')
  expect(change).toHaveBeenLastCalledWith('12.50')
  await userEvent.click(amount!)
  await userEvent.keyboard('{ArrowUp}{ArrowDown}{Enter}')
  await userEvent.click(buttons[4]!)
  expect(commit).not.toHaveBeenCalled()
})

test('NUMF28: денежный формат сохраняет знак, разряды и значение формы', async () => {
  const format = { style: 'currency', currency: 'USD' } as const
  const view = await render(
    <form>
      <DecimalField
        name="amount"
        locale="en-US"
        format={format}
        defaultValue="-9007199254740993.5"
      />
      <DecimalField locale="ru-RU" format={format} defaultValue="-1234.50" />
      <DecimalField
        locale="en-US"
        format={{ ...format, currencyDisplay: 'code' }}
        defaultValue="0"
      />
      <DecimalField format={format} />
    </form>,
  )
  expect(
    Array.from(
      view.container.querySelectorAll('input:not([type=hidden])'),
      el => (el as HTMLInputElement).value,
    ),
  ).toEqual([
    '-$9,007,199,254,740,993.50',
    '-1\u00a0234,50\u00a0$',
    'USD\u00a00.00',
    '',
  ])
  expect(
    new FormData(view.container.querySelector('form')!).get('amount'),
  ).toBe('-9007199254740993.5')
})
test('NUMF29: точность, шаг и смена валюты без округления и событий', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  const field = (currency: string, maxFractionDigits?: number) => (
    <DecimalField
      locale="en-US"
      format={{ style: 'currency', currency }}
      defaultValue="12.50"
      onValueChange={change}
      onValueCommitted={commit}
      maxFractionDigits={maxFractionDigits}
    />
  )
  const view = await render(field('USD'))
  const input = view.container.querySelector('input')!
  await view.rerender(field('JPY'))
  expect(input.value).toBe('¥12.50')
  expect(input.validity.valid).toBe(false)
  await view.rerender(field('KW'))
  expect(input.validity.valid).toBe(false)
  await view.rerender(field('KWD'))
  expect(input.value).toBe('KWD\u00a012.500')
  expect(change).not.toHaveBeenCalled()
  expect(commit).not.toHaveBeenCalled()
  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(change).toHaveBeenLastCalledWith('12.501')
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  await view.rerender(field('JPY', 2))
  await userEvent.keyboard('{ArrowUp}{Enter}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('12.51')
  input.select()
  await userEvent.keyboard('7.55')
  change.mockClear()
  await view.rerender(field('JPY'))
  expect(input.value).toBe('¥7.55')
  expect(input.validity.valid).toBe(false)
  await userEvent.keyboard('{Enter}')
  expect(change).not.toHaveBeenCalled()
  expect(commit).toHaveBeenCalledTimes(1)
})
test('NUMF30: валюта при вставке и редактировании, отмена шагов', async () => {
  const commit = vi.fn()
  const view = await render(
    <DecimalField
      locale="en-US"
      format={{ style: 'currency', currency: 'USD' }}
      defaultValue="12.50"
      onValueCommitted={commit}
    />,
  )
  const input = view.container.querySelector('input')!
  input.select()
  const paste = (text: string) => pasteText(input, text)
  expect(paste('EUR 1,000.00')).toBe(false)
  expect(input.value).toBe('$12.50')
  expect([input.selectionStart, input.selectionEnd]).toEqual([0, 6])
  for (const source of ['USD 1,000.00', '-$1,000.00', '1000.00'])
    expect(paste(source)).toBe(true)
  await userEvent.keyboard('1234.56')
  expect(input.value).toBe('$1,234.56')
  await userEvent.keyboard('{Backspace}{Enter}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('1234.5')
  await userEvent.keyboard('{ArrowUp}{ArrowUp}{Escape}')
  expect(input.value).toBe('$1,234.50')
  expect(commit).toHaveBeenCalledTimes(1)
})

const percent = { style: 'percent' } as const

test('NUMF31: доля в форме и точные нули при вводе процентов', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  const view = await render(
    <form>
      <NumberField
        locale="en-US"
        name="rate"
        format={percent}
        defaultValue={0.29}
      />
      <DecimalField
        locale="ru-RU"
        name="share"
        format={percent}
        defaultValue="-9007199254740993.00120"
        onValueChange={change}
        onValueCommitted={commit}
      />
      <DecimalField locale="ru-RU" name="raw" defaultValue="12.50" end="%" />
    </form>,
  )
  const form = view.container.querySelector('form')!
  const fields = form.querySelectorAll<HTMLInputElement>(
    'input:not([type=hidden])',
  )
  expect(Array.from(fields, i => i.value)).toEqual([
    '29%',
    '-900\u00a0719\u00a0925\u00a0474\u00a0099\u00a0300,120\u00a0%',
    '12,50',
  ])
  expect(Object.fromEntries(new FormData(form))).toEqual({
    rate: '0.29',
    share: '-9007199254740993.00120',
    raw: '12.50',
  })
  fields[1]!.select()
  await userEvent.keyboard('12,50')
  expect(change).toHaveBeenLastCalledWith('0.1250')
  expect(commit).not.toHaveBeenCalled()
  expect(new FormData(form).get('share')).toBe('0.1250')
  await userEvent.keyboard('{Enter}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('0.1250')
})
test('NUMF32: шаг в долях и точность видимых процентов', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  const view = await render(
    <>
      <NumberField
        format={percent}
        locale="en-US"
        defaultValue={0.125}
        maxFractionDigits={1}
        onValueChange={change}
        onValueCommitted={commit}
      />
      <DecimalField
        format={percent}
        locale="en-US"
        step="0.05"
        min="0"
        max="1"
        defaultValue="0.98"
        maxFractionDigits={0}
      />
    </>,
  )
  const [rate, bound] = view.container.querySelectorAll('input')
  rate!.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(rate!.value).toBe('13.5%')
  expect(change).toHaveBeenLastCalledWith(0.135)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(rate!.value).toBe('12.5%')
  rate!.select()
  await userEvent.keyboard('125.25{Enter}')
  expect(rate!.validity.valid).toBe(false)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Backspace}')
  bound!.focus()
  expect(commit).toHaveBeenCalledExactlyOnceWith(1.252)
  await userEvent.keyboard('{ArrowUp}')
  expect(bound!.value).toBe('100%')
  expect(bound!.validity.valid).toBe(true)
  await userEvent.keyboard('{ArrowDown}')
  expect(bound!.value).toBe('95%')
  rate!.select()
  await userEvent.keyboard('{Backspace}{Enter}')
  expect(commit).toHaveBeenLastCalledWith(null)
})
test('NUMF33: знак процента защищён, смена формата не меняет долю', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  const field = (enabled: boolean) => (
    <DecimalField
      locale="ru-RU"
      format={enabled ? percent : undefined}
      defaultValue="0.00125"
      onValueChange={change}
      onValueCommitted={commit}
    />
  )
  const view = await render(field(true))
  const input = view.container.querySelector('input')!
  expect(input.value).toBe('0,125\u00a0%')
  await view.rerender(field(false))
  expect(input.value).toBe('0,00125')
  await view.rerender(field(true))
  expect(change).not.toHaveBeenCalled()
  input.select()
  const paste = (text: string) => pasteText(input, text)
  expect(paste('12,5 %')).toBe(true)
  expect(paste('12,5')).toBe(true)
  for (const value of ['12%%', '%12', '12 ₽', '12 kg'])
    expect(paste(value)).toBe(false)
  expect(input.value).toBe('0,125\u00a0%')
  await userEvent.keyboard('-12,5{End}{Backspace}4')
  expect(input.value).toBe('-12,4\u00a0%')
  expect(change).toHaveBeenLastCalledWith('-0.124')
  await view.rerender(field(false))
  expect(input.value).toBe('-0,124')
  expect(commit).not.toHaveBeenCalled()
})

test('NUMF34: локальные единицы, подпись, пустое поле и ошибка конфигурации', async () => {
  const kg = { style: 'unit', unit: 'kilogram' } as const
  const view = await render(
    <>
      <NumberField format={kg} locale="ru-RU" defaultValue={-12.5} />
      <DecimalField format={kg} locale="en-US" defaultValue="12.50" />
      <DecimalField
        format={{ style: 'unit', label: '₽/м²' }}
        defaultValue="250"
      />
      <NumberField format={kg} />
      <NumberField
        format={{ style: 'unit', unit: 'klogram' }}
        defaultValue={7}
      />
      <DecimalField format={{ style: 'unit', label: ' ' }} defaultValue="12" />
      <NumberField
        format={{ style: 'unit', unit: 'day' }}
        locale="en-US"
        defaultValue={1}
      />
    </>,
  )
  const inputs = view.container.querySelectorAll('input')
  expect(Array.from(inputs, i => i.value)).toEqual([
    '-12,5 кг',
    '12.50 kg',
    '250\u00a0₽/м²',
    '',
    '7',
    '12',
    '1 day',
  ])
  expect(inputs[4]!.validity.valid).toBe(false)
  expect(inputs[5]!.validity.valid).toBe(false)
  inputs[6]!.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(inputs[6]!.value).toBe('2 days')
})
test('NUMF35: единица percent и собственная подпись сохраняют значение и шаг', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  const view = await render(
    <form>
      <NumberField
        name="rate"
        locale="en-US"
        format={{ style: 'unit', unit: 'percent' }}
        defaultValue={12.5}
        onValueChange={change}
        onValueCommitted={commit}
      />
      <DecimalField
        name="price"
        locale="ru-RU"
        format={{ style: 'unit', label: '₽/м²' }}
        defaultValue="9007199254740993.50"
      />
    </form>,
  )
  const form = view.container.querySelector('form')!
  const inputs = form.querySelectorAll<HTMLInputElement>(
    'input:not([type=hidden])',
  )
  expect(inputs[0]!.value).toBe('12.5%')
  expect(inputs[1]!.value).toBe(
    '9\u00a0007\u00a0199\u00a0254\u00a0740\u00a0993,50\u00a0₽/м²',
  )
  expect(Object.fromEntries(new FormData(form))).toEqual({
    rate: '12.5',
    price: '9007199254740993.50',
  })
  inputs[0]!.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(change).toHaveBeenLastCalledWith(13.5)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(inputs[0]!.value).toBe('12.5%')
  inputs[0]!.select()
  await userEvent.keyboard('15{Enter}')
  expect(commit).toHaveBeenCalledExactlyOnceWith(15)
})
test('NUMF36: вставка единиц, каретка и кнопки в узком поле', async () => {
  const view = await render(
    <div style={{ width: 160 }}>
      <DecimalField
        locale="ru-RU"
        defaultValue="12.50"
        format={{ style: 'unit', unit: 'kilogram' }}
      />
    </div>,
  )
  const input = view.container.querySelector('input')!
  input.select()
  const paste = (text: string) => pasteText(input, text)
  expect(paste('5,50 кг')).toBe(true)
  expect(paste('5,50')).toBe(true)
  expect(paste('5,50 г')).toBe(false)
  expect(input.value).toBe('12,50 кг')
  await userEvent.keyboard('12345,6{End}{Backspace}7')
  expect(input.value).toBe('12\u00a0345,7 кг')
  expect(input.selectionStart).toBe(input.value.indexOf(' кг'))
  expect(input.getBoundingClientRect().right).toBeLessThanOrEqual(
    view.container.querySelector('button')!.getBoundingClientRect().left,
  )
  input.select()
  await userEvent.keyboard('1234567890123456789012345')
  expect(input.scrollWidth).toBeGreaterThan(input.clientWidth)
  expect(document.activeElement).toBe(input)
  expect(getComputedStyle(input).opacity).toBe('1')
  await expect
    .poll(() => input.scrollLeft + input.clientWidth)
    .toBeGreaterThanOrEqual(input.scrollWidth - 1)
  await userEvent.keyboard('{Home}{ArrowRight}')
  expect(input.selectionStart).toBe(1)
  input.select()
  await userEvent.keyboard('{Backspace}')
  expect(input.value).toBe('')
})

test('NUMF37: начало числа и единица остаются при переполнении, расширение возвращает обычный ввод', async () => {
  const change = vi.fn()
  const view = await render(
    <UiCanvas>
      <div style={{ width: 176 }}>
        <DecimalField
          name="price"
          locale="ru-RU"
          format={{ style: 'unit', label: '₽/м²' }}
          defaultValue="-123456789012345.00"
          onValueChange={change}
        />
      </div>
    </UiCanvas>,
  )
  const input = view.container.querySelector<HTMLInputElement>(
    'input:not([type=hidden])',
  )!
  const frame = input.closest<HTMLElement>('[data-field-frame]')!
  const preview = () => frame.querySelector<HTMLElement>('[data-field-preview]')
  await expect.poll(() => preview() !== null).toBe(true)
  const digits = preview()!.firstElementChild as HTMLElement
  expect(digits.scrollWidth).toBeGreaterThan(digits.clientWidth)
  expect(getComputedStyle(digits).textOverflow).toBe('ellipsis')
  expect(preview()!.lastElementChild!.textContent!.trim()).toBe('₽/м²')
  expect(preview()!.getBoundingClientRect().right).toBeLessThanOrEqual(
    frame.querySelector('button')!.getBoundingClientRect().left,
  )
  expect(input.value).toBe(
    '-123\u00a0456\u00a0789\u00a0012\u00a0345,00\u00a0₽/м²',
  )
  input.focus()
  expect(getComputedStyle(preview()!).display).toBe('none')
  expect(getComputedStyle(input).opacity).toBe('1')
  input.select()
  expect(input.selectionEnd).toBe(input.value.length)
  input.blur()
  expect(getComputedStyle(preview()!).display).not.toBe('none')
  expect(getComputedStyle(input).opacity).toBe('0')
  frame.parentElement!.style.width = '480px'
  await expect.poll(preview).toBeNull()
  expect(change).not.toHaveBeenCalled()
})

test('NUMF38: полное значение в подсказке, редактирование и шаг без потери фокуса', async () => {
  const commit = vi.fn()
  const view = await render(
    <UiCanvas>
      <div style={{ width: 160 }}>
        <button>Start</button>
        <NumberField
          locale="en-US"
          format={{ style: 'unit', unit: 'kilogram' }}
          defaultValue={123456789012}
          onValueCommitted={commit}
        />
      </div>
    </UiCanvas>,
  )
  const input = view.container.querySelector('input')!
  const tooltip = () =>
    document.querySelector('[data-tooltip-popup]')?.textContent
  await userEvent.hover(input)
  await expect.poll(tooltip).toBe(input.value)
  await userEvent.unhover(input)
  await expect.poll(tooltip).toBeUndefined()
  view.container.querySelector('button')!.focus()
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(input)
  await expect.poll(tooltip).toBe(input.value)
  expect(getComputedStyle(input).opacity).toBe('1')
  await userEvent.keyboard('{Home}')
  expect(input.selectionStart).toBe(0)
  await userEvent.keyboard('{End}{ArrowUp}')
  expect(input.value).toBe('123,456,789,013 kg')
  expect(document.activeElement).toBe(input)
  expect(commit).not.toHaveBeenCalled()
  input.select()
  await userEvent.keyboard('7{Enter}')
  await expect.poll(tooltip).toBeUndefined()
  expect(input.value).toBe('7 kg')
  expect(commit).toHaveBeenCalledExactlyOnceWith(7)
})

test('NUMF39: шаг раскрывает последние разряды при клике, стрелке и фокусе кнопки', async () => {
  const commit = vi.fn()
  const view = await render(
    <UiCanvas>
      <div style={{ width: 170 }}>
        <DecimalField
          locale="ru-RU"
          format={{ style: 'unit', label: '₽/м²' }}
          defaultValue="123456789012345.00"
          onValueCommitted={commit}
        />
      </div>
    </UiCanvas>,
  )
  const input = view.container.querySelector('input')!
  const [less, more] = view.container.querySelectorAll('button')
  const endVisible = async () => {
    await expect
      .poll(() => input.scrollLeft + input.clientWidth)
      .toBeGreaterThanOrEqual(input.scrollWidth - 1)
    expect(input.selectionStart).toBe(input.value.indexOf('\u00a0₽'))
    expect(document.activeElement).toBe(input)
  }
  input.focus()
  await userEvent.keyboard('{Home}')
  await userEvent.click(more!)
  expect(input.value.endsWith(',01\u00a0₽/м²')).toBe(true)
  await endVisible()
  await userEvent.keyboard('{Home}{ArrowRight}')
  await userEvent.click(less!)
  expect(input.value.endsWith(',00\u00a0₽/м²')).toBe(true)
  await endVisible()
  await userEvent.keyboard('{Home}{ArrowUp}')
  await endVisible()
  await userEvent.keyboard('{Home}')
  expect(input.selectionStart).toBe(0)
  await userEvent.keyboard('{Tab}{Enter}{Enter}')
  expect(document.activeElement).toBe(less)
  const preview = view.container.querySelector<HTMLElement>(
    '[data-field-preview]',
  )!
  expect(getComputedStyle(preview.firstElementChild!).justifyContent).toBe(
    'flex-end',
  )
  expect(preview.textContent).toContain(',99')
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Tab}{Tab}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('123456789012344.99')
  expect(preview.hasAttribute('data-stepped')).toBe(false)
})

test('NUMF43: clicking reset discards the edit without committing and restores the original scale', async () => {
  const changed = vi.fn(),
    committed = vi.fn()
  const shared = {
    locale: 'en-US' as const,
    onValueChange: changed,
    onValueCommitted: committed,
  }
  const { container } = await render(
    <>
      <form id="costs">
        <NumberField
          {...shared}
          name="ratio"
          defaultValue={0.125}
          format={{ style: 'percent' }}
        />
        <DecimalField
          {...shared}
          name="amount"
          defaultValue="12.00"
          format={{ style: 'currency', currency: 'USD' }}
        />
      </form>
      <button type="reset" form="costs">
        Reset
      </button>
    </>,
  )
  const form = container.querySelector('form')!
  const reset = container.querySelector<HTMLButtonElement>('[type=reset]')!
  for (const input of container.querySelectorAll<HTMLInputElement>(
    'input:not([type=hidden])',
  )) {
    const original = input.value
    input.focus()
    await userEvent.keyboard('{ArrowUp}')
    expect(input.value).not.toBe(original)
    changed.mockClear()
    await userEvent.click(reset)
    await expect.poll(() => input.value).toBe(original)
    expect(changed).not.toHaveBeenCalled()
    expect(committed).not.toHaveBeenCalled()
    expect(Object.fromEntries(new FormData(form))).toEqual({
      ratio: '0.125',
      amount: '12.00',
    })
    input.focus()
    await userEvent.keyboard('{ArrowUp}{Escape}')
    expect(input.value).toBe(original)
  }
})

test('NUMF44: external form owner, cancelled reset, invalid draft, null and controlled values', async () => {
  let cancel = true
  const committed = vi.fn()
  const { container } = await render(
    <>
      <form
        id="order"
        onReset={event => {
          if (cancel) event.preventDefault()
        }}
      />
      <NumberField
        form="order"
        name="count"
        label="Count"
        max={20}
        defaultValue={null}
        onValueCommitted={committed}
      />
      <DecimalField
        form="order"
        name="price"
        label="Price"
        max="20"
        value="10.50"
        onValueCommitted={committed}
      />
    </>,
  )
  const form = container.querySelector('form')!
  const inputs = container.querySelectorAll<HTMLInputElement>(
    'input:not([type=hidden])',
  )
  for (const input of inputs) {
    input.focus()
    input.select()
    await userEvent.keyboard('25{Enter}')
    expect(input.validity.valid).toBe(false)
    cancel = true
    form.reset()
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(input.value).toBe('25')
    expect(input.validity.valid).toBe(false)
    cancel = false
    form.reset()
    await expect.poll(() => input.validity.valid).toBe(true)
    expect(container.querySelector('[role=alert]')).toBeNull()
    expect(input.value).toBe(input === inputs[0] ? '' : '10.50')
    expect(Object.fromEntries(new FormData(form))).toEqual({
      count: '',
      price: '10.50',
    })
  }
  expect(committed).not.toHaveBeenCalled()
})

test('NUMF45: requestSubmit reads the draft, Tab commits once even when the next button resets', async () => {
  const events: string[] = []
  const { container } = await render(
    <form
      onSubmit={e => {
        e.preventDefault()
        events.push('submit ' + new FormData(e.currentTarget).get('qty'))
      }}
    >
      <NumberField
        name="qty"
        showStepper={false}
        defaultValue={1}
        onValueCommitted={v => events.push('commit ' + v)}
      />
      <button type="reset">Reset</button>
    </form>,
  )
  const input = container.querySelector<HTMLInputElement>(
    'input:not([type=hidden])',
  )!
  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  container.querySelector('form')!.requestSubmit()
  expect(events).toEqual(['submit 2'])
  await userEvent.tab()
  expect(document.activeElement).toBe(container.querySelector('button'))
  expect(events).toEqual(['submit 2', 'commit 2'])
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => input.value).toBe('1')
  expect(events).toHaveLength(2)
})

test('a reset press without a focusable destination skips commit only for its own form', async () => {
  const committed = vi.fn()
  const { container } = await render(
    <>
      <form id="other">
        <button type="reset">Other</button>
      </form>
      <form id="current">
        <DecimalField defaultValue="12.50" onValueCommitted={committed} />
        <button type="reset">
          <span>Restore</span>
        </button>
      </form>
    </>,
  )
  const input = container.querySelector<HTMLInputElement>(
    'input:not([type=hidden])',
  )!
  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  await userEvent.click(container.querySelector('#other button')!)
  expect(committed).toHaveBeenCalledExactlyOnceWith('12.51')
  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  const reset = container.querySelector('#current button span')!
  reset.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
  input.blur()
  reset.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
  container.querySelector<HTMLFormElement>('#current')!.reset()
  await expect.poll(() => input.value).toBe('12.50')
  expect(committed).toHaveBeenCalledOnce()
})
