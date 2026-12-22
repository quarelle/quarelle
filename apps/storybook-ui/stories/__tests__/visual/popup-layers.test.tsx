import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Button, Popover, Tooltip } from '@quarelle/ui'

function Layers({ hint = true }) {
  return (
    <Popover defaultOpen>
      <Popover.Trigger>
        <Button>Details</Button>
      </Popover.Trigger>
      <Popover.Content label="Booking" width={260}>
        <Tooltip
          open={hint}
          interactive
          side="bottom"
          arrow={false}
          title="Booking code"
        >
          <Button>Reference</Button>
        </Tooltip>
        <div style={{ paddingTop: 4 }}>
          <Popover.Close>
            <Button>Close details</Button>
          </Popover.Close>
        </div>
      </Popover.Content>
    </Popover>
  )
}

const hint = () => document.querySelector<HTMLElement>('[data-tooltip-popup]')
const panel = () => document.querySelector<HTMLElement>('[role="dialog"]')

test('ZLY1: popup and tooltip levels can change independently while open', async () => {
  await render(<Layers />)
  await expect.poll(hint).toBeTruthy()
  const popup = panel()!.parentElement!
  const tooltip = hint()!.parentElement!
  const levels = () =>
    [popup, tooltip].map(node => getComputedStyle(node).zIndex)
  expect(levels()).toEqual(['1499', '1500'])
  for (const node of [popup, tooltip])
    node.style.setProperty('--qrl-comp-z-index-tooltip', '3100')
  expect(levels()).toEqual(['1499', '3100'])
  for (const node of [popup, tooltip])
    node.style.setProperty('--qrl-comp-z-index-popup', '3000')
  expect(levels()).toEqual(['3000', '3100'])
})

test('ZLY2: interactive hint covers a panel action until dismissed', async () => {
  const view = await render(<Layers />)
  await expect.poll(hint).toBeTruthy()
  const action = panel()!.querySelectorAll('button')[1]
  const target = () => {
    const box = action.getBoundingClientRect()
    return document.elementFromPoint(
      box.x + box.width / 2,
      box.y + box.height / 2,
    )
  }
  await expect.poll(() => hint()?.contains(target())).toBe(true)
  await view.rerender(<Layers hint={false} />)
  await expect.poll(hint).toBeNull()
  expect(action.contains(target())).toBe(true)
  await userEvent.click(action)
  await expect.poll(panel).toBeNull()
})
