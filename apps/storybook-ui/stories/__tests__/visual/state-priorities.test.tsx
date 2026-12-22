import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../standards/states.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { ActionPriority, InvalidFields, SelectionAndFocus } =
  composeStories(stories)

test('Busy actions respect pending and remain disabled when pending ends', async () => {
  const { container } = await render(<ActionPriority />)
  const [busy, blocked] = container.querySelectorAll('button')
  const [pending, disabled] = container.querySelectorAll('[role=checkbox]')
  const count = () => container.querySelector('output')!.textContent
  expect(busy!.getAttribute('aria-disabled')).not.toBe('true')
  expect(blocked!.getAttribute('aria-busy')).toBe('true')
  expect(blocked!.getAttribute('aria-disabled')).toBe('true')
  expect(blocked!.disabled).toBe(false)
  await userEvent.click(busy!)
  expect(count()).toMatch(/1$/)
  await userEvent.keyboard('{Tab}{Enter} ')
  expect(document.activeElement).toBe(blocked)
  await userEvent.click(blocked!, { force: true })
  expect(count()).toMatch(/1$/)
  await userEvent.click(disabled!)
  await userEvent.click(pending!)
  expect(blocked!.disabled).toBe(true)
  expect(blocked!.hasAttribute('data-pending')).toBe(false)
  await userEvent.click(disabled!)
  expect(blocked!.getAttribute('aria-disabled')).not.toBe('true')
  await userEvent.click(blocked!)
  expect(count()).toMatch(/2$/)
})

test('An external error stays associated with the field across access modes', async () => {
  const { container } = await render(<InvalidFields />)
  const fields = container.querySelectorAll('input')
  expect(fields).toHaveLength(3)
  for (const field of fields) {
    expect(field.getAttribute('aria-invalid')).toBe('true')
    const message = document.getElementById(
      field.getAttribute('aria-describedby')!,
    )
    expect(message?.getAttribute('role')).toBe('alert')
  }
  await userEvent.fill(fields[0]!, 'Q2')
  expect(fields[0]!.hasAttribute('aria-invalid')).toBe(false)
  await userEvent.keyboard('{Tab}x')
  expect(document.activeElement).toBe(fields[1])
  expect(fields[1]!.readOnly).toBe(true)
  expect(fields[1]!.value).toBe('Q1')
  expect(fields[2]!.disabled).toBe(true)
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).not.toBe(fields[2])
  expect(container.querySelectorAll('[role=alert]')).toHaveLength(2)
})

test('Moving focus and hovering preserve selected and disabled options', async () => {
  const view = await render(<SelectionAndFocus />)
  const list = view.getByRole('listbox').element() as HTMLElement
  const options = list.querySelectorAll('[role=option]')
  const selection = () =>
    Array.from(options, item => item.getAttribute('aria-selected'))
  await userEvent.hover(options[0]!)
  list.focus()
  await userEvent.keyboard('{Home}{ArrowDown}')
  expect(list.getAttribute('aria-activedescendant')).toBe(options[1]!.id)
  expect(selection()).toEqual(['true', 'false', 'true'])
  expect(options[2]!.getAttribute('aria-disabled')).toBe('true')
  await userEvent.keyboard(' ')
  expect(selection()).toEqual(['true', 'true', 'true'])
  await userEvent.click(options[2]!, { force: true })
  expect(selection()).toEqual(['true', 'true', 'true'])
})
