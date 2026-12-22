import { Menu } from '@base-ui/react/menu'
import { Popover } from '@base-ui/react/popover'
import { Select } from '@base-ui/react/select'
import { type ReactNode, version } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Button } from '../../../../../libs/ui/button/src'
import { IconButton } from '../../../../../libs/ui/icon-button/src'
import { SelectTrigger } from '../../../../../libs/ui/select-trigger/src/SelectTrigger'

const target = () => document.querySelector<HTMLButtonElement>('button')!

const triggers = [
  () => <Button pending>Open</Button>,
  () => (
    <IconButton pending label="Open">
      X
    </IconButton>
  ),
  () => <SelectTrigger pending>Open</SelectTrigger>,
]

for (const [name, Trigger] of [
  ['Menu', Menu.Trigger],
  ['Select', Select.Trigger],
  ['Popover', Popover.Trigger],
] as const) {
  test(`${name} respects blocked triggers in both render orders`, async () => {
    const changed = vi.fn()
    const Root = ({ children }: { children: ReactNode }) => {
      if (name === 'Menu')
        return <Menu.Root onOpenChange={changed}>{children}</Menu.Root>
      if (name === 'Select')
        return <Select.Root onOpenChange={changed}>{children}</Select.Root>
      return <Popover.Root onOpenChange={changed}>{children}</Popover.Root>
    }
    for (const element of [
      ...triggers.map(make => <Trigger render={make()} />),
      <IconButton pending label="Open" render={<Trigger />}>
        X
      </IconButton>,
      <IconButton
        disabled
        tooltipWhenDisabled
        label="Open"
        render={<Trigger />}
      >
        X
      </IconButton>,
    ]) {
      const view = await render(<Root>{element}</Root>)
      const button = target()
      button.focus()
      expect(document.activeElement).toBe(button)
      await userEvent.click(button, { force: true })
      await userEvent.keyboard('{ArrowDown}{Enter} ')
      expect(changed).not.toHaveBeenCalled()
      await view.unmount()
    }
    const view = await render(
      <Root>
        <IconButton aria-busy label="Open" render={<Trigger />}>
          X
        </IconButton>
      </Root>,
    )
    await userEvent.click(target())
    await expect.poll(() => changed.mock.calls.length).toBeGreaterThan(0)
    await view.unmount()
  })
}

test('IconButton retains focus when adding and removing a tooltip', async () => {
  const icon = (tooltip?: string) => (
    <IconButton aria-label="Open" tooltip={tooltip}>
      X
    </IconButton>
  )
  const view = await render(icon())
  const button = target()
  button.focus()
  for (const title of ['Open', undefined]) {
    await view.rerender(icon(title))
    expect(target()).toBe(button)
    expect(document.activeElement).toBe(button)
  }
})

test('Button refs detach on replacement and unmount', async () => {
  for (const Control of [Button, IconButton, SelectTrigger]) {
    const supportsCleanup = Number.parseInt(version) >= 19
    const disposers: Array<ReturnType<typeof vi.fn>> = []
    const callback = vi.fn((node: HTMLButtonElement | null) => {
      if (!node || !supportsCleanup) return
      const dispose = vi.fn(() => {})
      disposers.push(dispose)
      return dispose
    })
    const object = { current: null as HTMLButtonElement | null }
    const view = await render(
      <Control aria-label="Open" ref={callback}>
        X
      </Control>,
    )
    await view.rerender(
      <Control aria-label="Open" ref={object}>
        X
      </Control>,
    )
    expect(object.current).toBe(target())
    if (supportsCleanup) {
      expect(disposers.length).toBeGreaterThan(0)
      for (const dispose of disposers) expect(dispose).toHaveBeenCalledTimes(1)
    }
    await view.rerender(
      <Control aria-label="Open" ref={callback}>
        X
      </Control>,
    )
    expect(object.current).toBeNull()
    await view.unmount()
    if (supportsCleanup) {
      expect(disposers.length).toBeGreaterThanOrEqual(2)
      expect(callback).not.toHaveBeenCalledWith(null)
      for (const dispose of disposers) expect(dispose).toHaveBeenCalledTimes(1)
    } else {
      expect(callback).toHaveBeenLastCalledWith(null)
    }
  }
})
