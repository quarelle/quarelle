import { createRef, type ReactNode } from 'react'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  Field,
  FieldError,
  Menu,
  NavigationItem,
  PanelStack,
  SelectTrigger,
  type SelectTriggerProps,
} from '@quarelle/ui'
import { PopupItem } from '../../../../../libs/ui/popup/src/items/PopupItem'
import '../../../../../libs/ui/theme/src/theme.css'

test('UCT1: Field accepts input values and decorations, FieldError accepts children', async () => {
  // @ts-expect-error An input cannot contain text.
  void (<Field>Text</Field>)
  const invalid = { defaultValue: 'Text', children: 'Text' }
  // @ts-expect-error Spreading input attributes must not bypass the restriction.
  void (<Field {...invalid} />)
  const ref = createRef<HTMLInputElement>()
  await render(
    <>
      <Field
        ref={ref}
        render={<input />}
        defaultValue="42"
        start="#"
        end="kg"
      />
      <FieldError id="message">Invalid weight</FieldError>
    </>,
  )
  expect(ref.current?.value).toBe('42')
  expect(document.getElementById('message')?.textContent).toBe('Invalid weight')
})

test('UCT2: only explicit Ghost accepts a leading decoration', async () => {
  // @ts-expect-error The implicit variant is Outline.
  void (<SelectTrigger start={<svg />} />)
  // @ts-expect-error Outline has no leading decoration.
  void (<SelectTrigger variant="outline" start={<svg />} />)
  const plain = (variant: SelectTriggerProps['variant']) => (
    <SelectTrigger variant={variant}>Language</SelectTrigger>
  )
  const ghost: SelectTriggerProps = { variant: 'ghost', start: <svg /> }
  await render(
    <>
      {plain('outline')}
      {plain('ghost')}
      <SelectTrigger {...ghost}>Language</SelectTrigger>
    </>,
  )
  expect(document.querySelectorAll('[data-select-trigger-icon]')).toHaveLength(
    1,
  )
})

const empty = [undefined, null, false, true, '']
const icon = '[data-popup-item-icon], [data-select-trigger-icon]'

function Rows({ start }: { start?: ReactNode }) {
  return (
    <>
      <SelectTrigger variant="ghost" start={start}>
        Language
      </SelectTrigger>
      <NavigationItem title="Profile" start={start} onAction={() => {}} />
      <PanelStack root="main" backLabel={name => name}>
        <PanelStack.Panel id="main" title="Main">
          <PanelStack.Item to="settings" title="Settings" start={start} />
        </PanelStack.Panel>
        <PanelStack.Panel id="settings" title="Settings">
          Content
        </PanelStack.Panel>
      </PanelStack>
    </>
  )
}

test('Empty decorations leave no gaps and changing start preserves focus', async () => {
  const view = await render(<Rows />)
  const trigger = document.querySelector('button')!
  trigger.focus()
  for (const start of [0, ...empty]) {
    await view.rerender(<Rows start={start} />)
    const icons = Array.from(
      document.querySelectorAll(icon),
      node => node.textContent,
    )
    expect(icons).toEqual(start === 0 ? ['0', '0', '0'] : [])
    expect(document.activeElement).toBe(trigger)
  }
})

test('Menu maps empty start to no column while keeping selection and section marks', async () => {
  await render(
    <Menu>
      <Menu.Trigger>
        <button>Open</button>
      </Menu.Trigger>
      <Menu.Content>
        {empty.map((start, index) => (
          <Menu.Item key={index} start={start} onSelect={() => {}}>
            Command
          </Menu.Item>
        ))}
        <Menu.CheckboxItem checked start={null} onCheckedChange={() => {}}>
          Check
        </Menu.CheckboxItem>
        <Menu.RadioGroup value="a" onValueChange={() => {}}>
          <Menu.RadioItem value="a" start={false}>
            Radio
          </Menu.RadioItem>
        </Menu.RadioGroup>
        <Menu.Section id="more" title="More" start="" />
        <Menu.Item start={0} end={0} onSelect={() => {}}>
          Zero
        </Menu.Item>
      </Menu.Content>
    </Menu>,
  )
  await userEvent.click(document.querySelector('button')!)
  await expect.poll(() => document.querySelector('[role=menu]')).not.toBeNull()
  const menu = document.querySelector('[role=menu]')!
  expect(
    Array.from(menu.querySelectorAll(icon), node => node.textContent),
  ).toEqual(['0'])
  expect(menu.textContent).toContain('0Zero0')
  expect(
    menu.querySelectorAll('[data-popup-item-mark="checked"]'),
  ).toHaveLength(2)
  expect(menu.querySelector('[data-popup-item-mark="submenu"]')).not.toBeNull()
})

test('Grid menus can still reserve a blank icon column explicitly', async () => {
  await render(<PopupItem label="Aligned" icon={null} />)
  expect(document.querySelector('[data-popup-item-icon]')).not.toBeNull()
})
