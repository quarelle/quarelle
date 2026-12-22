import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  Button,
  IconButton,
  LoadErrorState,
  SelectTrigger,
  Select,
  Combobox,
} from '@quarelle/ui'

test('PGL1: action spinners preserve dimensions and accessible names', async () => {
  const view = (pending: boolean) => (
    <>
      <Button pending={pending} start={<span>+</span>}>
        Save
      </Button>
      <IconButton pending={pending} label="Refresh" active count={3}>
        <span>+</span>
      </IconButton>
      <LoadErrorState
        title="Failed"
        retryLabel="Retry"
        pending={pending}
        onRetry={() => {}}
      />
    </>
  )
  const screen = await render(view(false))
  const buttons = Array.from(screen.container.querySelectorAll('button'))
  const dimensions = () =>
    buttons.map(button => [button.offsetWidth, button.offsetHeight])
  const initial = dimensions()
  await screen.rerender(view(true))
  expect(dimensions()).toEqual(initial)
  expect(buttons).toHaveLength(3)
  const bubble = buttons[1]!.querySelector('[data-active-indicator]')!
  await expect.poll(() => getComputedStyle(bubble).opacity).toBe('0')
  buttons.forEach((button, index) => {
    expect(button).toHaveAccessibleName(['+ Save', 'Refresh', 'Retry'][index])
    const spinner = button.querySelector('[data-pending-spinner]')!
    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    expect(button.querySelector('[data-pending-arc]')).toBeNull()
    const rect = button.getBoundingClientRect()
    const box = spinner.getBoundingClientRect()
    expect(box.left + box.width / 2).toBeCloseTo(rect.left + rect.width / 2, 0)
    expect(box.top + box.height / 2).toBeCloseTo(rect.top + rect.height / 2, 0)
  })
})

test('PGL2: pending fields retain their value with one spinner at the end', async () => {
  const field = {
    options: [{ label: 'Omsk', value: 'oms' }],
    value: 'oms',
    onValueChange: () => {},
    label: 'City',
    pending: true,
  }
  const { container } = await render(
    <div style={{ width: 240 }}>
      <SelectTrigger pending>Omsk</SelectTrigger>
      <Select {...field} />
      <Combobox {...field} />
    </div>,
  )
  expect(container.querySelectorAll('[data-pending-spinner]')).toHaveLength(3)
  expect(container.querySelector('input[role=combobox]')).toHaveValue('Omsk')
  for (const spinner of container.querySelectorAll('[data-pending-spinner]')) {
    const control = spinner.closest('button,[data-field-frame]')!
    const rect = control.getBoundingClientRect()
    const box = spinner.getBoundingClientRect()
    expect(Math.abs(rect.right - box.left - box.width / 2 - 16)).toBeLessThan(2)
    expect(box.top + box.height / 2).toBeCloseTo(rect.top + rect.height / 2, 0)
    if (control.matches('button')) expect(control).toHaveTextContent('Omsk')
  }
})
