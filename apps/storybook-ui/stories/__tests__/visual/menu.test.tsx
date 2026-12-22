import { composeStories } from '@storybook/react-vite'
import { forwardRef, useState } from 'react'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { test, expect } from 'vitest'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'
import { type UiRoleProps } from '@quarelle/core'
import { Button, Menu } from '@quarelle/ui'
import * as stories from '../../UI.Menu.stories'

const { MenuPlayground, MenuKeyboard, MenuCheckboxes, MenuRadio, MenuActions } =
  composeStories(stories)
const menu = () => document.querySelector<HTMLElement>('[role=menu]')
const items = () =>
  Array.from(menu()!.querySelectorAll<HTMLElement>('[role^=menuitem]'))
const opened = async () => expect.poll(() => !!menu()).toBe(true)
const closed = async () => expect.poll(() => !!menu()).toBe(false)
test('RND3: поверхность меню и пункт используют внешнюю и внутреннюю роли', async () => {
  const view = await render(<MenuPlayground />)
  await userEvent.click(view.getByRole('button'))
  await opened()
  const surface = menu()!
  const item = items()[0]!
  const radius = (el: Element) => getComputedStyle(el).borderTopLeftRadius
  expect(radius(surface)).toBe('10px')
  expect(radius(item)).toBe('6px')
  expect(
    item.getBoundingClientRect().top - surface.getBoundingClientRect().top,
  ).toBeCloseTo(4, 0)
  surface.style.setProperty('--radius-lg', '14px')
  expect(radius(surface)).toBe('14px')
  expect(radius(item)).toBe('6px')
})

test('Menu deletion asks before executing and restores focus on cancel', async () => {
  const { container } = await render(<MenuPlayground />)
  const trigger = container.querySelector('button')!
  await userEvent.click(trigger)
  await opened()
  await expect.poll(() => menu()?.contains(document.activeElement)).toBe(true)
  await userEvent.keyboard('{End}')
  await expect.poll(() => document.activeElement).toBe(items().at(-1))
  await userEvent.keyboard('{Enter}')
  await closed()
  const [, keep, confirm] = container.querySelectorAll('button')
  expect(document.activeElement).toBe(keep)
  expect(confirm!.dataset.tone).toBe('danger')
  expect(container.querySelector('[aria-busy=true]')).toBeNull()
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(trigger)
  expect(container.querySelectorAll('button')).toHaveLength(1)
})
function Sample() {
  const [open, setOpen] = useState(false)
  return (
    <Menu open={open} onOpenChange={setOpen}>
      <Menu.Trigger>
        <Button>Document</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Group label="File">
          <Menu.Item onSelect={() => {}} disabled>
            Print
          </Menu.Item>
        </Menu.Group>
        <Menu.Separator />
        <Menu.Group>
          <Menu.Item danger onSelect={() => setOpen(false)}>
            Delete
          </Menu.Item>
        </Menu.Group>
      </Menu.Content>
    </Menu>
  )
}
test('UIKB27: menu presentation roles update independently without replacing the focused command', async () => {
  const Surface = forwardRef<HTMLDivElement, UiRoleProps['MenuSurface']>(
    (props, ref) => <div {...props} ref={ref} data-surface="" />,
  )
  const Label = ({ children }: UiRoleProps['MenuGroupLabel']) => (
    <span data-label="">{children}</span>
  )
  const Content = ({
    children,
    kind,
    checked,
  }: UiRoleProps['MenuItemContent']) => (
    <span data-kind={kind} data-checked={checked}>
      {children}
    </span>
  )
  function Options() {
    const [checked, setChecked] = useState(false)
    return (
      <Menu>
        <Menu.Trigger>
          <Button>Display</Button>
        </Menu.Trigger>
        <Menu.Content>
          <Menu.Group label="Layout">
            <Menu.CheckboxItem checked={checked} onCheckedChange={setChecked}>
              Show details
            </Menu.CheckboxItem>
          </Menu.Group>
        </Menu.Content>
      </Menu>
    )
  }
  const tree = (label: boolean, content: boolean) => (
    <UiComponentsProvider
      components={{
        MenuSurface: Surface,
        MenuGroupLabel: label ? Label : undefined,
        MenuItemContent: content ? Content : undefined,
      }}
    >
      <Options />
    </UiComponentsProvider>
  )
  const view = await render(tree(true, true))
  const trigger = view.container.querySelector('button')!
  trigger.focus()
  await userEvent.keyboard('{Enter}')
  await opened()
  const popup = menu()!
  const [item] = items()
  await expect.poll(() => document.activeElement).toBe(item)
  expect(popup.hasAttribute('data-surface')).toBe(true)
  expect(popup.querySelector('[data-label]')?.textContent).toBe('Layout')
  await userEvent.keyboard(' ')
  await expect
    .poll(() =>
      item.querySelector('[data-kind=checkbox]')?.getAttribute('data-checked'),
    )
    .toBe('true')
  await view.rerender(tree(false, true))
  expect(popup.querySelector('[data-label]')).toBeNull()
  expect(item.querySelector('[data-kind=checkbox]')).toBeTruthy()
  await view.rerender(tree(true, false))
  expect(menu()).toBe(popup)
  expect(popup.querySelector('[data-label]')).toBeTruthy()
  expect(item.querySelector('[data-kind]')).toBeNull()
  expect(item).toHaveFocus()
  expect(item.getAttribute('aria-checked')).toBe('true')
  await userEvent.keyboard('{Escape}')
  await closed()
  expect(trigger).toHaveFocus()
})
test('MNU2: controlled commands, group adapter and separator', async () => {
  const view = await render(
    <UiComponentsProvider
      components={{
        MenuGroupLabel: ({ children }: UiRoleProps['MenuGroupLabel']) => (
          <span data-label="">{children}</span>
        ),
        MenuItemContent: ({
          children,
          kind,
        }: UiRoleProps['MenuItemContent']) => (
          <span data-kind={kind}>{children}</span>
        ),
      }}
    >
      <Sample />
    </UiComponentsProvider>,
  )
  await userEvent.click(view.container.querySelector('button')!)
  await opened()
  expect(menu()!.querySelector('[data-label]')?.textContent).toBe('File')
  expect(menu()!.querySelectorAll('[role=group]')).toHaveLength(2)
  expect(menu()!.querySelectorAll('[role=separator]')).toHaveLength(1)
  expect(items()[0].getAttribute('aria-disabled')).toBe('true')
  expect(items()[1].dataset.tone).toBe('danger')
  expect(items()[1].querySelector('[data-kind=command]')).toBeTruthy()
  await userEvent.click(items()[1])
  await closed()
})
test('MNU3: keyboard skips labels and separators, matches text and returns focus', async () => {
  const view = await render(<MenuKeyboard />)
  const trigger = view.container.querySelector('button')!
  trigger.focus()
  await userEvent.keyboard('{Enter}')
  await opened()
  const [first, second, third] = items()
  await expect.poll(() => document.activeElement === first).toBe(true)
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  expect(document.activeElement).toBe(third)
  await userEvent.keyboard(second.textContent!.trim()[0].toLowerCase())
  await expect.poll(() => document.activeElement === second).toBe(true)
  await userEvent.keyboard('{Escape}')
  await closed()
  expect(document.activeElement).toBe(trigger)
})
test('MNU4: checkboxes toggle independently without closing or nesting focus targets', async () => {
  const view = await render(<MenuCheckboxes />)
  await userEvent.click(view.container.querySelector('button')!)
  await opened()
  const [a, b] = items()
  expect(a.getAttribute('role')).toBe('menuitemcheckbox')
  expect(a.querySelector('input,button,[tabindex]')).toBeNull()
  await userEvent.click(b)
  expect(a.getAttribute('aria-checked')).toBe('true')
  expect(b.getAttribute('aria-checked')).toBe('true')
  a.focus()
  await userEvent.keyboard(' ')
  await expect.poll(() => a.getAttribute('aria-checked')).toBe('false')
  expect(b.getAttribute('aria-checked')).toBe('true')
  expect(menu()).toBeTruthy()
})
test('MNU5: radio selection closes and reopens with one checked item', async () => {
  const view = await render(<MenuRadio />)
  const trigger = view.container.querySelector('button')!
  await userEvent.click(trigger)
  await opened()
  expect(items()[0].getAttribute('role')).toBe('menuitemradio')
  await userEvent.click(items()[2])
  await closed()
  expect(trigger.textContent).toContain('125%')
  await userEvent.click(trigger)
  await opened()
  expect(items().map(item => item.getAttribute('aria-checked'))).toEqual([
    'false',
    'false',
    'true',
  ])
})
test('MNU6: a pending command keeps the menu open and blocks repeat activation', async () => {
  const view = await render(<MenuActions />)
  await userEvent.click(view.container.querySelector('button')!)
  await opened()
  const item = items()[0]
  await userEvent.click(item)
  expect(item.hasAttribute('data-disabled')).toBe(true)
  expect(item.querySelector('[data-spinner]')).toBeTruthy()
  await expect
    .poll(() => item.hasAttribute('data-disabled'), { timeout: 3200 })
    .toBe(false)
  expect(menu()).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  await closed()
})

function Alternate({ zoom, show }: { zoom: string; show: boolean }) {
  return (
    <Menu>
      <Menu.Trigger>
        <Button>Options</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.CheckboxItem
          checked={show}
          onCheckedChange={() => {}}
          closeOnSelect
        >
          Lines
        </Menu.CheckboxItem>
        <Menu.RadioGroup value={zoom} onValueChange={() => {}}>
          <Menu.RadioItem value="a" closeOnSelect={false}>
            Small
          </Menu.RadioItem>
          <Menu.RadioItem value="b" closeOnSelect={false}>
            Large
          </Menu.RadioItem>
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu>
  )
}
test('closeOnSelect overrides defaults and the application can update an open menu', async () => {
  const view = await render(<Alternate zoom="a" show={false} />)
  await userEvent.click(view.container.querySelector('button')!)
  await opened()
  await userEvent.click(items()[2])
  await view.rerender(<Alternate zoom="b" show />)
  expect(items().map(item => item.getAttribute('aria-checked'))).toEqual([
    'true',
    'false',
    'true',
  ])
  await userEvent.click(items()[0])
  await closed()
})
