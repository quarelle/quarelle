import { createRef, type CSSProperties } from 'react'

import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import '../../../../../libs/ui/theme/src/theme.css'
import * as ui from '@quarelle/ui'
import { RadioGroup, type RadioGroupItemProps } from '@quarelle/ui'

// Радио кита (ADR 0183, PK24).

const Harness = ({ style }: { style?: CSSProperties }) => (
  <div className="qrl-theme" style={style}>
    <RadioGroup defaultValue="a" aria-label="Choice">
      <RadioGroup.Item value="a" data-testid="radio" />
    </RadioGroup>
  </div>
)

const radio = () => document.querySelector<HTMLElement>('[data-testid="radio"]')
const dotOf = () => radio()?.querySelector('[data-radio-dot]')
const box = (el: Element) => {
  const { width, height } = el.getBoundingClientRect()
  return [width, height]
}

describe('Радио кита', () => {
  test('PK24: размер и форма радио — токены --qrl-comp-radio-*: по умолчанию кружок размером флажка, точка вполовину и той же формы', async () => {
    const plain = await render(<Harness />)
    await expect.poll(() => dotOf()).toBeTruthy()
    expect(box(radio()!)).toEqual([16, 16])
    expect(getComputedStyle(radio()!).borderTopLeftRadius).toBe('50%')
    await plain.unmount()

    const themed = await render(
      <Harness
        style={
          {
            '--qrl-comp-radio-size': '24px',
            '--qrl-comp-radio-radius': '4px',
          } as CSSProperties
        }
      />,
    )
    await expect.poll(() => dotOf()).toBeTruthy()
    const dot = dotOf()!
    expect(box(radio()!)).toEqual([24, 24])
    expect(getComputedStyle(radio()!).borderTopLeftRadius).toBe('4px')
    expect(box(dot)).toEqual([12, 12])
    expect(getComputedStyle(dot).borderTopLeftRadius).toBe('4px')
    await themed.unmount()
  })
})

describe('RadioGroup вне грида', () => {
  test('RAD6: публичный пункт передаёт ref и меняет только свою группу', async () => {
    expect('Radio' in ui).toBe(false)
    const ref = createRef<HTMLSpanElement>()
    const item: RadioGroupItemProps = { value: 'csv', children: 'CSV' }
    const screen = await render(
      <>
        <RadioGroup defaultValue="pdf" aria-label="Export">
          <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
          <div>
            <RadioGroup.Item {...item} ref={ref} />
          </div>
        </RadioGroup>
        <RadioGroup defaultValue="pdf" aria-label="Preview">
          <RadioGroup.Item value="pdf">Preview PDF</RadioGroup.Item>
          <RadioGroup.Item value="csv">Preview CSV</RadioGroup.Item>
        </RadioGroup>
      </>,
    )
    const csv = screen
      .getByRole('radio', { name: 'CSV', exact: true })
      .element()
    expect(ref.current).toBe(csv)
    await userEvent.click(csv)
    expect(csv.getAttribute('aria-checked')).toBe('true')
    expect(
      screen
        .getByRole('radio', { name: 'Preview PDF' })
        .element()
        .getAttribute('aria-checked'),
    ).toBe('true')
  })

  test('RAD1: публичная группа переключает один вариант и сообщает выбранное значение', async () => {
    const values: string[] = []
    const screen = await render(
      <RadioGroup
        defaultValue="pdf"
        aria-label="Format"
        onValueChange={value => values.push(value)}
      >
        <RadioGroup.Item value="pdf" aria-label="PDF" />
        <RadioGroup.Item value="csv" aria-label="CSV" />
      </RadioGroup>,
    )
    const csv = screen.getByRole('radio', { name: 'CSV' })
    await userEvent.click(csv.element())
    expect(values).toEqual(['csv'])
    expect(csv.element().getAttribute('aria-checked')).toBe('true')
    expect(
      screen
        .getByRole('radio', { name: 'PDF' })
        .element()
        .getAttribute('aria-checked'),
    ).toBe('false')
    await screen.unmount()
  })
  test('RAD2: подпись задаёт имя, подсвечивает рамку и переключает вариант', async () => {
    const screen = await render(
      <RadioGroup defaultValue="pdf" aria-label="Format">
        <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
        <RadioGroup.Item value="csv">CSV</RadioGroup.Item>
      </RadioGroup>,
    )
    const text = screen.getByText('CSV').element()
    const csv = screen.getByRole('radio', { name: 'CSV' }).element()
    const before = getComputedStyle(csv).borderColor
    await userEvent.hover(text)
    expect(getComputedStyle(text).cursor).toBe('pointer')
    expect(getComputedStyle(text.closest('label')!).userSelect).toBe('none')
    await expect.poll(() => getComputedStyle(csv).borderColor).not.toBe(before)
    await userEvent.click(text)
    expect(csv.getAttribute('aria-checked')).toBe('true')
    await screen.unmount()
  })
  test('RAD3: стрелки пропускают недоступный пункт, заблокированная группа сохраняет значение', async () => {
    for (const mode of ['option', 'disabled', 'readOnly']) {
      const changes: string[] = []
      const screen = await render(
        <RadioGroup
          defaultValue="pdf"
          aria-label="Format"
          disabled={mode === 'disabled'}
          readOnly={mode === 'readOnly'}
          onValueChange={value => changes.push(value)}
        >
          <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
          <RadioGroup.Item value="xlsx" disabled={mode === 'option'}>
            XLSX
          </RadioGroup.Item>
          <RadioGroup.Item value="csv">CSV</RadioGroup.Item>
        </RadioGroup>,
      )
      const text = screen.getByText('XLSX').element()
      expect(getComputedStyle(text).cursor).toBe('default')
      await userEvent.click(text, { force: true })
      expect(changes).toEqual([])
      const first = screen
        .getByRole('radio', { name: 'PDF' })
        .element() as HTMLElement
      first.focus()
      await userEvent.keyboard('{ArrowDown}')
      expect(changes).toEqual(mode === 'option' ? ['csv'] : [])
      expect(first.getAttribute('aria-checked')).toBe(String(mode !== 'option'))
      await screen.unmount()
    }
  })

  test('RAD4: successive arrow keys change selection immediately', async () => {
    await render(
      <RadioGroup aria-label="Format" defaultValue="pdf">
        <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
        <RadioGroup.Item value="csv">CSV</RadioGroup.Item>
      </RadioGroup>,
    )
    const [pdf, csv] = document.querySelectorAll<HTMLElement>('[role=radio]')
    pdf!.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(csv)
    expect(csv).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{ArrowLeft}')
    expect(pdf).toHaveAttribute('aria-checked', 'true')
  })
  test('RAD5: application can restore a choice without marking a radio busy', async () => {
    const group = (value: string) => (
      <RadioGroup aria-label="Format" value={value}>
        <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
        <RadioGroup.Item value="csv">CSV</RadioGroup.Item>
      </RadioGroup>
    )
    const view = await render(group('pdf'))
    await view.rerender(group('csv'))
    expect(document.querySelector('[aria-checked=true]')).toHaveAccessibleName(
      'CSV',
    )
    await view.rerender(group('pdf'))
    expect(document.querySelector('[aria-checked=true]')).toHaveAccessibleName(
      'PDF',
    )
    expect(
      document.querySelector('[aria-busy=true],[data-pending-arc]'),
    ).toBeNull()
  })
})
