import { composeStories } from '@storybook/react-vite'
import { test, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { within, waitFor, userEvent } from 'storybook/test'
import * as CheckboxGroup from '../../UI.CheckboxGroup.stories'
import * as ListBox from '../../UI.ListBox.stories'
import * as Menu from '../../UI.Menu.stories'
import * as Popover from '../../UI.Popover.stories'
import * as Tooltip from '../../UI.Tooltip.stories'
test('CheckboxGroup playground interaction', async () => {
  const { CheckboxGroupPlayground } = composeStories(CheckboxGroup)
  const { container: canvasElement } = await render(<CheckboxGroupPlayground />)
  const canvas = within(canvasElement)
  const item = canvas.getAllByRole('checkbox')[1]!
  await userEvent.click(item)
  await expect(item).toBeChecked()
  await userEvent.click(item)
})
test('ListBox playground interaction', async () => {
  const { ListBoxPlayground } = composeStories(ListBox)
  const { container: canvasElement } = await render(<ListBoxPlayground />)
  const canvas = within(canvasElement)
  const options = canvas.getAllByRole('option')
  await userEvent.click(options[1]!)
  await expect(options[1]).toHaveAttribute('aria-selected', 'true')
  await userEvent.click(options[0]!)
})
test('Menu playground interaction', async () => {
  const { MenuPlayground } = composeStories(Menu)
  const { container: canvasElement } = await render(<MenuPlayground />)
  const canvas = within(canvasElement)
  const trigger = canvas.getByRole('button')
  await userEvent.click(trigger)
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'))
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
})
test('Popover playground interaction', async () => {
  const { PopoverPlayground } = composeStories(Popover)
  const { container: canvasElement } = await render(<PopoverPlayground />)
  const canvas = within(canvasElement)
  const trigger = canvas.getByRole('button')
  await userEvent.click(trigger)
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'))
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
})
test('Tooltip playground interaction', async () => {
  const { TooltipPlayground } = composeStories(Tooltip)
  const { container: canvasElement } = await render(<TooltipPlayground />)
  const canvas = within(canvasElement)
  const button = canvas.getByRole('button')
  const report = () =>
    canvasElement.ownerDocument.querySelector('[role="dialog"]')
  await userEvent.click(button)
  await waitFor(() => expect(report()).toHaveTextContent('128'))
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(report()).toBeNull())
  expect(button).toHaveAttribute('aria-expanded', 'false')
})
