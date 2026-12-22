import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render } from 'vitest-browser-react'
import {
  Checkbox,
  DateField,
  Field,
  ListBox,
  NumberField,
  RadioGroup,
  Switch,
  TextArea,
  TextAreaPopover,
  TimeField,
} from '@quarelle/ui'
import { DATA_GRID_THEME_CLASS } from '../../../../../libs/grid/rendering/src/theme'
import '../../../../../libs/ui/theme/src/theme.css'
import {
  contrast,
  effectiveBg,
  inBothThemes,
  toRgba,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'

afterEach(cleanup)

function opacity(root: Element, selector: string) {
  const node = root.querySelector(selector)
  if (!node) throw new Error('Missing ' + selector)
  let value = 1
  for (
    let el: Element | null = node;
    el && el !== root;
    el = el.parentElement
  ) {
    value *= Number(getComputedStyle(el).opacity)
  }
  return value
}

function set(theme: HTMLElement, role: string, value: number) {
  theme.style.setProperty('--qrl-comp-' + role + '-opacity', String(value))
}

test('SOP1: choice controls inherit both defaults and allow independent overrides', async () => {
  const { container } = await render(
    <div className={DATA_GRID_THEME_CLASS}>
      <Checkbox label="Checked" checked readOnly />
      <Checkbox label="Mixed" checked={false} indeterminate readOnly />
      <Checkbox label="Empty" checked={false} readOnly />
      <Checkbox label="Locked" checked disabled />
      <RadioGroup aria-label="Format" readOnly defaultValue="pdf">
        <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
      </RadioGroup>
      <RadioGroup aria-label="Export" disabled defaultValue="csv">
        <RadioGroup.Item value="csv">CSV</RadioGroup.Item>
      </RadioGroup>
      <Switch aria-label="Archive" readOnly />
      <Switch aria-label="Compress" disabled />
    </div>,
  )
  const theme = container.firstElementChild as HTMLElement
  const read = () =>
    [
      '[aria-label="Checked"]',
      '[aria-label="Mixed"]',
      '[aria-label="Empty"]',
      '[role="checkbox"]',
      '[role="radio"][data-readonly]',
      '[role="radio"][data-disabled]',
      '[role="switch"][data-readonly]',
      '[role="switch"][data-disabled]',
    ].map(selector => opacity(theme, selector))
  expect(read()).toEqual([0.65, 0.65, 0.9, 0.5, 0.65, 0.5, 0.65, 0.5])
  set(theme, 'readonly', 0.8)
  set(theme, 'disabled', 0.4)
  await expect.poll(read).toEqual([0.8, 0.8, 0.9, 0.4, 0.8, 0.4, 0.8, 0.4])
  set(theme, 'checkbox-readonly', 0.7)
  set(theme, 'checkbox-readonly-empty', 0.95)
  set(theme, 'checkbox-disabled', 0.3)
  await expect.poll(read).toEqual([0.7, 0.7, 0.95, 0.3, 0.8, 0.4, 0.8, 0.4])
  set(theme, 'radio-readonly', 0.72)
  set(theme, 'radio-disabled', 0.32)
  set(theme, 'switch-readonly', 0.74)
  set(theme, 'switch-disabled', 0.34)
  await expect.poll(read).toEqual([0.7, 0.7, 0.95, 0.3, 0.72, 0.32, 0.74, 0.34])
})

test('SOP2: a field dims each visible part once and ignores checkbox overrides', async () => {
  const { container } = await render(
    <div className={DATA_GRID_THEME_CLASS}>
      {['read', 'disabled'].map(mode => {
        const flags = {
          readOnly: mode === 'read',
          disabled: mode === 'disabled',
        }
        return (
          <section key={mode}>
            <Field aria-label="Name" end={<span>kg</span>} {...flags} />
            <TextArea label="Details" {...flags} />
            <TextAreaPopover label="Notes" value="Note" {...flags} />
            <TimeField
              label="Time"
              value="10:00"
              onValueChange={vi.fn()}
              {...flags}
            />
            <DateField
              label="Day"
              value="2026-03-12"
              onValueChange={vi.fn()}
              {...flags}
            />
            <div style={{ width: 96 }}>
              <NumberField
                label="Weight"
                defaultValue={1234567890123}
                format={{ style: 'unit', unit: 'kilogram' }}
                {...flags}
              />
            </div>
          </section>
        )
      })}
      <Field aria-label="Both" readOnly disabled />
    </div>,
  )
  const theme = container.firstElementChild as HTMLElement
  const rows = theme.querySelectorAll('section')
  const read = () =>
    Array.from(rows, row =>
      [
        'input[aria-label="Name"]',
        'textarea',
        'button[aria-labelledby]',
        '[data-segment="hours"]',
        '[data-segment="day"]',
        '[role="group"] button',
        '[data-field-preview]',
      ].map(sel => opacity(row, sel)),
    )
  const values = (ro: number, disabled: number) => [
    Array<number>(7).fill(ro),
    Array<number>(7).fill(disabled),
  ]
  await expect.poll(read).toEqual(values(0.65, 0.5))
  set(theme, 'checkbox-readonly', 0.91)
  set(theme, 'checkbox-disabled', 0.12)
  expect(read()).toEqual(values(0.65, 0.5))
  set(theme, 'readonly', 0.8)
  set(theme, 'disabled', 0.4)
  await expect.poll(read).toEqual(values(0.8, 0.4))
  const borders = () =>
    Array.from(
      rows,
      row =>
        getComputedStyle(row.querySelector('[data-field-frame]')!)
          .borderTopColor,
    )
  const before = borders()
  set(theme, 'field-readonly', 0.76)
  set(theme, 'field-disabled', 0.36)
  await expect.poll(read).toEqual(values(0.76, 0.36))
  expect(opacity(theme, '[aria-label="Both"]')).toBe(0.36)
  await expect
    .poll(() => borders().map((color, i) => color !== before[i]))
    .toEqual([true, true])
})

test.skip('SOP4: read-only field text, placeholders and control edges retain contrast', async () => {
  const { container } = await render(
    <div
      className={DATA_GRID_THEME_CLASS}
      style={{
        color: 'var(--qrl-comp-fg)',
        background: 'var(--qrl-sys-surface)',
      }}
    >
      <Field aria-label="Name" readOnly defaultValue="June" />
      <Field aria-label="Locked" readOnly disabled />
      <Field aria-label="Code" readOnly placeholder="Code" end="kg" />
      <TextArea label="Details" readOnly placeholder="Details" />
      <TextAreaPopover label="Notes" value="" readOnly placeholder="Notes" />
      <RadioGroup aria-label="Format" readOnly defaultValue="pdf">
        <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
        <RadioGroup.Item value="csv">CSV</RadioGroup.Item>
      </RadioGroup>
    </div>,
  )
  const root = container.firstElementChild as HTMLElement
  await inBothThemes(async () => {
    for (const mode of ['standard', 'more']) {
      root.dataset.qrlContrast = mode
      const ratio = (
        selector: string,
        part: 'border' | 'text' | 'placeholder',
      ) => {
        const el = root.querySelector(selector)!
        const style = getComputedStyle(
          el,
          part === 'placeholder' ? '::placeholder' : null,
        )
        const paint = toRgba(
          part === 'border' ? style.borderTopColor : style.color,
        )
        paint[3] = paint[3]! * opacity(root, selector)
        return contrast(paint, effectiveBg(el))
      }
      const name = 'input[aria-label="Name"]'
      expect(opacity(root, name)).toBe(mode === 'more' ? 0.75 : 0.65)
      expect(opacity(root, 'input[aria-label="Locked"]')).toBe(0.5)
      expect(opacity(root, '[role=radio]')).toBe(0.65)
      const text = mode === 'more' ? 7 : 4.5
      expect(ratio(name, 'text')).toBeGreaterThanOrEqual(text)
      for (const sel of [
        name,
        '[data-field-frame]',
        'textarea',
        'button[data-readonly]',
        '[role=radio][aria-checked=false]',
      ]) {
        expect(ratio(sel, 'border'), sel).toBeGreaterThanOrEqual(3)
      }
      for (const sel of ['input[placeholder]', 'textarea']) {
        expect(ratio(sel, 'placeholder'), sel).toBeGreaterThanOrEqual(text)
      }
      expect(ratio('[data-placeholder]', 'text')).toBeGreaterThanOrEqual(text)
    }
    set(root, 'field-readonly', 0.83)
    expect(opacity(root, 'textarea')).toBe(0.83)
    root.style.removeProperty('--qrl-comp-field-readonly-opacity')
  })
})

test('SOP3: disabled list options can diverge from the common disabled opacity', async () => {
  const { container } = await render(
    <div className={DATA_GRID_THEME_CLASS}>
      <ListBox
        label="Format"
        value="pdf"
        onValueChange={vi.fn()}
        options={[
          { value: 'pdf', label: 'PDF' },
          { value: 'csv', label: 'CSV', disabled: true },
        ]}
      />
      <Field aria-label="Name" disabled />
    </div>,
  )
  const theme = container.firstElementChild as HTMLElement
  const read = () =>
    [
      '[role="option"][aria-disabled="true"]',
      '[role="option"][aria-selected="true"]',
      'input',
    ].map(sel => opacity(theme, sel))
  expect(read()).toEqual([0.5, 1, 0.5])
  set(theme, 'disabled', 0.4)
  expect(read()).toEqual([0.4, 1, 0.4])
  set(theme, 'listbox-disabled', 0.6)
  expect(read()).toEqual([0.6, 1, 0.4])
})
