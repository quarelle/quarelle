import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Menu, Popover } from '@quarelle/ui'

for (const kind of ['Menu', 'Popover'] as const) {
  const selector = kind === 'Menu' ? '[role=menu]' : '[role=dialog]'
  function Example({ open, action }: { open?: boolean; action: () => void }) {
    return (
      <>
        {kind === 'Menu' ? (
          <Menu open={open}>
            <Menu.Trigger>
              <button>Open</button>
            </Menu.Trigger>
            <Menu.Content>
              <Menu.Item onSelect={action}>Run</Menu.Item>
            </Menu.Content>
          </Menu>
        ) : (
          <Popover open={open}>
            <Popover.Trigger>
              <button>Open</button>
            </Popover.Trigger>
            <Popover.Content label="Actions">
              <button onClick={action}>Run</button>
            </Popover.Content>
          </Popover>
        )}
        <input aria-label="Outside" />
      </>
    )
  }
  const focused = () =>
    document
      .querySelector<HTMLElement>(selector)
      ?.contains(document.activeElement)
  test(
    kind +
      ' returns focus during exit and Enter reopens without running the old action',
    async () => {
      const action = vi.fn()
      const view = await render(<Example action={action} />)
      const trigger = view.container.querySelector('button')!
      trigger.focus()
      await userEvent.keyboard('{Enter}')
      await expect.poll(focused).toBe(true)
      const panel = document.querySelector<HTMLElement>(selector)!
      await Promise.all(
        panel.getAnimations().map(animation => animation.finished),
      )
      panel.style.transitionDuration = '5s'
      await userEvent.keyboard('{Escape}')
      expect(panel.isConnected).toBe(true)
      expect(panel.inert).toBe(true)
      expect(document.activeElement).toBe(trigger)
      await userEvent.keyboard('{Enter}')
      expect(action).not.toHaveBeenCalled()
      await expect.poll(focused).toBe(true)
      expect(panel.inert).toBe(false)
      const outside = view.container.querySelector('input')!
      await userEvent.click(outside)
      await expect.poll(() => panel.inert).toBe(true)
      expect(document.activeElement).toBe(outside)
    },
  )
  test(kind + ' stays interactive when the owner declines Escape', async () => {
    const view = await render(<Example open={false} action={() => {}} />)
    view.container.querySelector('button')!.focus()
    await view.rerender(<Example open action={() => {}} />)
    await expect.poll(focused).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(focused()).toBe(true)
    expect(document.querySelector<HTMLElement>(selector)!.inert).toBe(false)
  })
}
