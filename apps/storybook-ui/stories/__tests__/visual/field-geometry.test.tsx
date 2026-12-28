import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  Button,
  Checkbox,
  Combobox,
  DateField,
  DateRangeField,
  DateTimeField,
  DateTimeRangeField,
  Field,
  NumberField,
  PhoneField,
  RadioGroup,
  SelectTrigger,
  Switch,
  TextField,
  TimeField,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

afterEach(cleanup)

function sizes(root: HTMLElement, field: number, action: number) {
  root.style.setProperty('--qrl-comp-field-height', field + 'px')
  root.style.setProperty('--qrl-comp-button-size-compact', action + 'px')
}
function check(
  frame: Element,
  button: Element,
  side: 'left' | 'right',
  inset: number,
) {
  const outer = frame.getBoundingClientRect()
  const inner = button.getBoundingClientRect()
  expect([
    inner.top - outer.top,
    side === 'left' ? inner.left - outer.left : outer.right - inner.right,
    outer.bottom - inner.bottom,
  ]).toEqual([inset, inset, inset])
}

test('FGE1: local size changes keep both edges symmetric and preserve stepper spacing and focus', async () => {
  const { container } = await render(
    <>
      <PhoneField
        label="Phone"
        defaultCountry="GB"
        defaultValue="02079460958"
        clearable
      />
      <TextField label="Name" defaultValue="Alex" clearable />
      <NumberField label="Count" defaultValue={5} showStepper />
      <Field aria-label="Unit" end={<span>kg</span>} />
    </>,
  )
  const frames = Array.from(
    container.querySelectorAll<HTMLElement>('[data-field-frame]'),
  )
  expect(frames).toHaveLength(4)
  const input = container.querySelector<HTMLInputElement>('input[type=tel]')!
  input.focus()
  for (const [height, size, inset] of [
    [32, 24, 4],
    [40, 28, 6],
    [28, 24, 2],
    [32, 24, 4],
  ] as const) {
    for (const frame of frames) sizes(frame, height, size)
    const [phone, text, number, unit] = frames
    expect(phone!.offsetHeight).toBe(height)
    expect(document.activeElement).toBe(input)
    check(phone!, phone!.querySelector('button')!, 'left', inset)
    for (const frame of [phone!, text!, number!]) {
      const button = Array.from(frame.querySelectorAll('button')).at(-1)!
      expect(button.offsetWidth).toBe(size)
      check(frame, button, 'right', inset)
    }
    const steps = number!.querySelectorAll('button')
    expect(steps[0]!.getBoundingClientRect().right).toBe(
      steps[1]!.getBoundingClientRect().left,
    )
    expect(
      unit!.getBoundingClientRect().right -
        unit!.lastElementChild!.getBoundingClientRect().right,
    ).toBeCloseTo(8, 3)
  }
})
test('FGE2: single-line calendar controls and the two-line exception', async () => {
  const props = { onValueChange: vi.fn(), locale: 'en-US' }
  const { container } = await render(
    <div style={{ width: 520 }}>
      <TimeField {...props} label="Time" value="10:00" />
      <DateField {...props} label="Day" value="2026-03-12" />
      <DateRangeField
        {...props}
        label="Days"
        value={{ from: '2026-03-12', to: '2026-03-14' }}
      />
      <DateTimeField {...props} label="Start" value="2026-03-12T10:00" />
      <DateTimeRangeField
        {...props}
        label="Period"
        value={{ from: '2026-03-12T10:00', to: '2026-03-14T11:00' }}
      />
    </div>,
  )
  const frames = Array.from(
    container.querySelectorAll<HTMLElement>('[role=group]'),
  ).filter(el => el.querySelector('button'))
  expect(frames).toHaveLength(5)
  for (const frame of frames) {
    sizes(frame, 40, 28)
    expect(frame.offsetHeight).toBe(40)
    check(
      frame,
      Array.from(frame.querySelectorAll('button')).at(-1)!,
      'right',
      6,
    )
  }
  const last = frames.at(-1)!
  container.firstElementChild!.setAttribute('style', 'width:300px')
  expect(last.offsetHeight).toBe(72)
  expect(
    last.getBoundingClientRect().right -
      Array.from(last.querySelectorAll('button'))
        .at(-1)!
        .getBoundingClientRect().right,
  ).toBe(4)
})
test('FGE3: combobox retains the action slot when pending and its own wrapping inset for multiple', async () => {
  const props = {
    label: 'City',
    options: [{ label: 'Omsk', value: 'OMS' }],
    onValueChange: vi.fn(),
  }
  const combo = (pending: boolean) => (
    <Combobox {...props} value="OMS" pending={pending} />
  )
  const view = await render(combo(false))
  const frame = view.container.querySelector<HTMLElement>('[data-field-frame]')!
  sizes(frame, 40, 28)
  const input = frame.querySelector('input')!
  const width = input.offsetWidth
  for (const pending of [true, false]) {
    await view.rerender(combo(pending))
    const action = pending
      ? frame.querySelector('[data-pending-spinner]')!.parentElement!
      : frame.querySelector('button')!
    check(frame, action, 'right', 6)
    expect(input.offsetWidth).toBe(width)
  }
  await view.rerender(<Combobox {...props} multiple value={['OMS']} />)
  const multi = view.container.querySelector<HTMLElement>('[data-field-frame]')!
  sizes(multi, 40, 28)
  await userEvent.click(multi.querySelector('input')!)
  await expect.poll(() => getComputedStyle(multi).paddingTop).toBe('3px')
  expect(getComputedStyle(multi).paddingRight).toBe('3px')
})
test('FGE4: ghost leading square and pending indicator follow trigger height', async () => {
  const trigger = (pending: boolean) => (
    <SelectTrigger variant="ghost" start={<svg />} pending={pending}>
      City
    </SelectTrigger>
  )
  const view = await render(trigger(false))
  const el = view.container.querySelector('button')!
  for (const [height, size] of [
    [32, 24],
    [40, 28],
    [28, 24],
  ] as const) {
    el.style.setProperty('--qrl-comp-select-trigger-height', height + 'px')
    el.style.setProperty('--qrl-comp-button-size-compact', size + 'px')
    check(
      el,
      el.querySelector('[data-select-trigger-icon]')!,
      'left',
      (height - size) / 2,
    )
    const center = (selector: string) => {
      const bounds = el.querySelector(selector)!.getBoundingClientRect()
      return el.getBoundingClientRect().right - (bounds.left + bounds.right) / 2
    }
    expect(center('[data-icon="selectDown"]')).toBeCloseTo(height / 2, 1)
    await view.rerender(trigger(true))
    expect(center('[data-pending-spinner]')).toBeCloseTo(height / 2, 1)
    await view.rerender(trigger(false))
  }
})

test('IGT1: shared geometry and individual button, field and trigger overrides', async () => {
  const { container } = await render(
    <div className="qrl-theme">
      <Button>Run</Button>
      <Field aria-label="Name" />
      <Field aria-label="Amount" end={<span>kg</span>} />
      <SelectTrigger>City</SelectTrigger>
      <SelectTrigger variant="ghost" start={<svg />}>
        Format
      </SelectTrigger>
    </div>,
  )
  const theme = container.querySelector<HTMLElement>('.qrl-theme')!
  const [button, trigger, ghost] = theme.querySelectorAll('button')
  const [field, amount] = theme.querySelectorAll('input')
  function measure() {
    return [button!, field!, trigger!].map(el => {
      const css = getComputedStyle(el)
      return [el.offsetHeight, parseFloat(css.paddingLeft)]
    })
  }
  const gaps = () => [
    getComputedStyle(button!).columnGap,
    getComputedStyle(amount!).paddingRight,
    getComputedStyle(trigger!).columnGap,
  ]
  expect(measure()).toEqual([
    [32, 7],
    [32, 7],
    [32, 7],
  ])
  expect(gaps()).toEqual(['6px', '6px', '4px'])
  theme.style.setProperty('--qrl-comp-control-height', '40px')
  theme.style.setProperty('--qrl-comp-control-padding-x', '12px')
  theme.style.setProperty('--qrl-comp-control-gap', '8px')
  expect(measure()).toEqual([
    [40, 11],
    [40, 11],
    [40, 11],
  ])
  expect(gaps()).toEqual(['8px', '8px', '4px'])
  theme.style.setProperty('--qrl-comp-button-size', '36px')
  theme.style.setProperty('--qrl-comp-button-padding-x', '15px')
  theme.style.setProperty('--qrl-comp-button-gap', '12px')
  theme.style.setProperty('--qrl-comp-toolbar-button-size', '48px')
  expect(measure()).toEqual([
    [36, 15],
    [40, 11],
    [40, 11],
  ])
  expect(gaps()).toEqual(['12px', '8px', '4px'])
  theme.style.setProperty('--qrl-comp-field-height', '32px')
  theme.style.setProperty('--qrl-comp-field-padding-x', '7px')
  theme.style.setProperty('--qrl-comp-field-gap', '6px')
  expect(measure()).toEqual([
    [36, 15],
    [32, 7],
    [40, 11],
  ])
  theme.style.setProperty('--qrl-comp-select-trigger-height', '28px')
  theme.style.setProperty('--qrl-comp-select-trigger-padding-x', '5px')
  theme.style.setProperty('--qrl-comp-select-trigger-gap', '2px')
  expect(measure()).toEqual([
    [36, 15],
    [32, 7],
    [28, 5],
  ])
  expect(gaps()).toEqual(['12px', '6px', '2px'])
  expect(getComputedStyle(ghost!).columnGap).toBe('8px')
  theme.style.setProperty('--qrl-comp-select-trigger-ghost-gap', '12px')
  expect(getComputedStyle(ghost!).columnGap).toBe('12px')
  expect(getComputedStyle(trigger!).columnGap).toBe('2px')
})

test('IGT2: choice sizes and label gaps have shared defaults and local overrides', async () => {
  const { container } = await render(
    <div className="qrl-theme">
      <Checkbox checked={false}>Save</Checkbox>
      <RadioGroup aria-label="Format" defaultValue="pdf">
        <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
      </RadioGroup>
      <Switch>Notify</Switch>
    </div>,
  )
  const theme = container.querySelector<HTMLElement>('.qrl-theme')!
  const measure = () =>
    ['checkbox', 'radio', 'switch'].map(role => {
      const control = theme.querySelector<HTMLElement>('[role="' + role + '"]')!
      return [
        control.offsetHeight,
        parseFloat(
          getComputedStyle(control.closest('label') ?? control.parentElement!)
            .columnGap,
        ),
      ]
    })
  expect(measure()).toEqual([
    [16, 8],
    [16, 8],
    [18, 8],
  ])
  theme.style.setProperty('--qrl-comp-choice-size', '20px')
  theme.style.setProperty('--qrl-comp-choice-label-gap', '12px')
  expect(measure()).toEqual([
    [20, 12],
    [20, 12],
    [18, 12],
  ])
  theme.style.setProperty('--qrl-comp-checkbox-size', '24px')
  theme.style.setProperty('--qrl-comp-checkbox-label-gap', '4px')
  expect(measure()).toEqual([
    [24, 4],
    [20, 12],
    [18, 12],
  ])
  theme.style.setProperty('--qrl-comp-radio-size', '16px')
  theme.style.setProperty('--qrl-comp-radio-label-gap', '6px')
  theme.style.setProperty('--qrl-comp-switch-label-gap', '8px')
  expect(measure()).toEqual([
    [24, 4],
    [16, 6],
    [18, 8],
  ])
})
