import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  Button,
  Combobox,
  IconButton,
  Select,
  SelectTrigger,
} from '@quarelle/ui'

const props = {
  label: 'City',
  options: [{ label: 'Omsk', value: 'OMS' }],
  onValueChange: vi.fn(),
}
const controls = {
  Button: (pending: boolean) => <Button pending={pending}>Save</Button>,
  Overlay: (pending: boolean) => (
    <IconButton variant="overlay" label="Save" pending={pending}>
      <span>+</span>
    </IconButton>
  ),
  Trigger: (pending: boolean) => (
    <SelectTrigger pending={pending}>City</SelectTrigger>
  ),
  Select: (pending: boolean) => (
    <Select {...props} value={null} pending={pending} />
  ),
}

test.each(Object.entries(controls))(
  '%s keeps its regular keyboard focus through spinner fade',
  async (name, control) => {
    const view = await render(control(false))
    view.container.tabIndex = -1
    view.container.focus()
    await userEvent.tab()
    const target = document.activeElement as HTMLElement
    const look = () => [
      getComputedStyle(target).boxShadow,
      getComputedStyle(target).outlineWidth,
      getComputedStyle(target).outlineStyle,
      target.getBoundingClientRect().toJSON(),
    ]
    expect(view.container.contains(target)).toBe(true)
    await expect.poll(() => getComputedStyle(target).boxShadow).not.toBe('none')
    const rest = look()
    for (const pending of [true, false, true, false]) {
      await view.rerender(control(pending))
      expect(target.getAttribute('aria-disabled') === 'true').toBe(
        pending && name !== 'Select',
      )
      expect(document.activeElement).toBe(target)
      expect(target.matches(':focus-visible')).toBe(true)
      expect(look()).toEqual(rest)
      expect(
        target
          .querySelector('[data-pending-spinner]')
          ?.getAttribute('data-phase'),
      ).toBe(pending ? 'pending' : 'leaving')
    }
    await expect
      .poll(() => target.querySelector('[data-pending-spinner]'))
      .toBeNull()
    expect(look()).toEqual(rest)
  },
)

test.each([false, true])(
  'Combobox keeps its regular focus ring while saving and fading (multiple=%s)',
  async multiple => {
    const field = (pending: boolean) =>
      multiple ? (
        <Combobox {...props} multiple value={['OMS']} pending={pending} />
      ) : (
        <Combobox {...props} value="OMS" pending={pending} />
      )
    const view = await render(field(false))
    await userEvent.tab()
    const input = document.querySelector('[role=combobox]')!
    const frame = input.closest('[data-field-frame]')!
    const host = frame.parentElement!
    const spinner = () => host.querySelector('[data-pending-spinner]')
    const focus = () => {
      expect(document.activeElement).toBe(input)
      expect(input.matches(':focus-visible')).toBe(true)
      const style = getComputedStyle(frame)
      return [
        style.borderColor,
        style.borderWidth,
        style.boxShadow,
        getComputedStyle(host).outline,
        frame.getBoundingClientRect().toJSON(),
      ]
    }
    const initial = focus()
    expect(getComputedStyle(frame).boxShadow).not.toBe('none')
    for (const saving of [true, false, true, false]) {
      await view.rerender(field(saving))
      expect(focus()).toEqual(initial)
      expect(spinner()?.getAttribute('data-phase')).toBe(
        saving ? 'pending' : 'leaving',
      )
      expect(spinner()!.closest('[data-field-frame]')).toBe(frame)
      if (!multiple) {
        expect(frame.querySelector('button') !== null).toBe(!saving)
        expect(spinner()!.getBoundingClientRect().width).toBeGreaterThan(0)
      }
    }
    await expect.poll(spinner).toBeNull()
    expect(focus()).toEqual(initial)
  },
)

test('Combobox keeps the regular input focus while results refresh without a saving spinner', async () => {
  await render(<Combobox {...props} value={null} loadingState="loading" />)
  await userEvent.tab()
  const input = document.querySelector('[role=combobox]')!
  expect(document.activeElement).toBe(input)
  expect(document.querySelector('[data-pending-spinner]')).toBeNull()
  expect(
    getComputedStyle(input.closest('[data-field-frame]') ?? input).boxShadow,
  ).not.toBe('none')
})

test('Combobox spinner does not intercept Tab or Shift+Tab', async () => {
  await render(
    <>
      <Combobox {...props} value="OMS" pending />
      <button type="button">Next</button>
    </>,
  )
  const input = document.querySelector('[role=combobox]')!
  for (const [key, focused] of [
    ['{Tab}', true],
    ['{Tab}', false],
    ['{Shift>}{Tab}{/Shift}', true],
  ] as const) {
    await userEvent.keyboard(key)
    expect(document.activeElement === input).toBe(focused)
    expect(document.querySelector('[data-pending-spinner]')).not.toBeNull()
  }
})
