import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ListBox, Select, Combobox } from '@quarelle/ui'

const options = Array.from({ length: 500 }, (_, value) => ({
  value,
  label: 'Name ' + value,
  record: { department: 'Team ' + value },
}))
const content = ({ option }: { option: (typeof options)[number] }) => ({
  start: '★',
  end: option.value,
  description: option.record.department,
})
const valueContent = ({ option }: { option: (typeof options)[number] }) => ({
  start: <span data-avatar="">{option.record.department}</span>,
})
const props = {
  options,
  label: 'People',
  value: 0,
  onValueChange: () => {},
  getOptionContent: content,
}

test('LKP3: mounted rows retain descriptions and marks across the virtual window', async () => {
  await render(<ListBox {...props} virtualized />)
  const list = document.querySelector<HTMLElement>('[role=listbox]')!
  const items = () => list.querySelectorAll<HTMLElement>('[role=option]')
  await expect.poll(() => items()[0]?.textContent).toContain('Team 0')
  expect(items()[0]?.textContent).toContain('★Name 0Team 00')
  expect(items().length).toBeLessThan(80)
  await expect
    .poll(
      () =>
        items()[1]!.getBoundingClientRect().top -
        items()[0]!.getBoundingClientRect().bottom,
    )
    .toBeCloseTo(2, 0)
  list.focus()
  await userEvent.keyboard('{End}')
  await expect.poll(() => list.textContent).toContain('Team 499')
  await expect
    .poll(
      () =>
        items()[items().length - 1]!.getBoundingClientRect().bottom <=
        list.getBoundingClientRect().bottom + 1,
    )
    .toBe(true)
})

for (const Control of [Select, Combobox]) {
  test(
    'LKP4: ' +
      Control.name +
      ' keeps off-page selection decoration separate from option contents',
    async () => {
      const field = {
        ...props,
        options: options.slice(1, 4),
        selectedOptions: [options[0]!],
        getValueContent: valueContent,
      }
      await render(
        Control === Select ? <Select {...field} /> : <Combobox {...field} />,
      )
      const avatar = () => document.querySelector<HTMLElement>('[data-avatar]')!
      expect(avatar().textContent).toBe('Team 0')
      const input = document.querySelector<HTMLInputElement>(
        'input[role=combobox]',
      )
      const control =
        input ?? document.querySelector<HTMLElement>('button[aria-haspopup]')!
      if (Control === Select)
        expect(control).toHaveAccessibleName('People Team 0 Name 0')
      await userEvent.click(control)
      await expect
        .poll(() => document.querySelector('[role=option]')?.textContent)
        .toContain('Team 1')
      if (input) {
        await userEvent.keyboard('n')
        await expect
          .poll(() => getComputedStyle(avatar()).visibility)
          .toBe('hidden')
        await userEvent.keyboard('{Escape}')
        await expect
          .poll(() => getComputedStyle(avatar()).visibility)
          .toBe('visible')
      }
    },
  )
}
