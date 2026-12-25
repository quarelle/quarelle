import { composeKeys } from '../composition'
import { useState } from 'react'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { test, expect, vi } from 'vitest'
import { PanelStack, Popover, Button, type PanelStackProps } from '@quarelle/ui'

test('UIREV5: removing a branch prunes only local history and preserves external focus', async () => {
  const sample = (available: boolean, path?: string[]) => (
    <div>
      <button id="outside">Outside</button>
      <PanelStack
        root="main"
        backLabel={s => s}
        path={path}
        defaultPath={['sub']}
      >
        <PanelStack.Panel id="main" title="Main">
          <PanelStack.Item to="sub" title="Open" />
        </PanelStack.Panel>
        {available && (
          <PanelStack.Panel id="sub" title="Second">
            Details
          </PanelStack.Panel>
        )}
      </PanelStack>
    </div>
  )
  const view = await render(sample(true))
  const outside = view.container.querySelector('button')!
  outside.focus()
  await view.rerender(sample(false))
  await view.rerender(sample(true))
  expect(view.container.textContent).not.toContain('Details')
  expect(document.activeElement).toBe(outside)
  await view.rerender(sample(true, ['sub']))
  expect(view.container.textContent).toContain('Details')
  expect(document.activeElement).toBe(outside)
})

function Sample({
  long = false,
  hide = false,
  ...props
}: Partial<PanelStackProps> & { long?: boolean; hide?: boolean }) {
  return (
    <PanelStack root="main" backLabel={name => 'Back to ' + name} {...props}>
      <PanelStack.Panel id="main" title="Main">
        <input aria-label="Draft" />
        {long &&
          Array.from({ length: 20 }, (_, i) => <div key={i}>Line {i}</div>)}
        {!hide && <PanelStack.Item to="profile" title="Profile" />}
        <PanelStack.Item to="language" disabled title="Locked" />
      </PanelStack.Panel>
      <PanelStack.Panel id="profile" title="Profile">
        <PanelStack.Item to="language" title="Language" value="English" />
        <Popover>
          <Popover.Trigger>
            <Button>Help</Button>
          </Popover.Trigger>
          <Popover.Content label="Help">
            <Popover.Close>
              <Button>Done</Button>
            </Popover.Close>
          </Popover.Content>
        </Popover>
      </PanelStack.Panel>
      <PanelStack.Panel id="language" title="Language">
        <input aria-label="Language" />
      </PanelStack.Panel>
    </PanelStack>
  )
}
function WindowStack({ long = false }: { long?: boolean }) {
  return (
    <div className="qrl-theme">
      <Popover>
        <Popover.Trigger>
          <Button>Open</Button>
        </Popover.Trigger>
        <Popover.Content label="Settings" width={280} maxHeight={165}>
          <Sample long={long} />
        </Popover.Content>
      </Popover>
    </div>
  )
}
const active = () =>
  document.querySelector<HTMLElement>(
    '[data-popup-level] [data-panel-page]:not([hidden])',
  )!
const target = (id: string) =>
  active().querySelector<HTMLButtonElement>('[data-panel-target="' + id + '"]')!
const back = () =>
  active().querySelector<HTMLButtonElement>('[data-popup-level-back]')!
const panel = async (id: string) =>
  expect.poll(() => active()?.dataset.panelPage).toBe(id)
const open = async () => {
  await userEvent.click(document.querySelector('button')!)
  await panel('main')
}
const esc = () => userEvent.keyboard('{Escape}')
test('PSTK8: reverse from the visible height and ignore fields in snapshots and hidden pages', async () => {
  await render(
    <div className="qrl-theme">
      <Popover>
        <Popover.Trigger>
          <Button>Open</Button>
        </Popover.Trigger>
        <Popover.Content label="Settings" width={280} maxHeight={210}>
          <PanelStack root="main" backLabel={name => name} keepMounted>
            <PanelStack.Panel id="main" title="Main">
              <PanelStack.Item to="profile" title="Profile" />
            </PanelStack.Panel>
            <PanelStack.Panel id="profile" title="Profile">
              <input aria-label="Name" />
              <div style={{ height: 300 }} />
            </PanelStack.Panel>
          </PanelStack>
        </Popover.Content>
      </Popover>
    </div>,
  )
  await open()
  const frame = document.querySelector<HTMLElement>('[data-popover-body]')!
  const popup = frame.closest<HTMLElement>('[role=dialog]')!
  const start = popup.offsetHeight
  const padding = getComputedStyle(frame).paddingBlock
  frame.style.setProperty('--qrl-comp-motion-duration', '5s')
  target('profile').focus()
  await userEvent.keyboard('{Enter}')
  await panel('profile')
  const enter = frame.getAnimations()[0]!
  enter.pause()
  enter.currentTime = 1500
  const middle = popup.offsetHeight
  expect(middle).toBeGreaterThan(start)
  expect(middle).toBeLessThan(210)
  await esc()
  await panel('main')
  const leave = frame.getAnimations()[0]!
  leave.pause()
  leave.currentTime = 0
  expect(popup.offsetHeight).toBe(middle)
  expect(document.activeElement).toBe(target('profile'))
  const snapshot = frame.querySelector('[data-popup-level-snapshot]')!
  expect(snapshot.querySelector('input')).not.toBeNull()
  expect(getComputedStyle(frame).paddingBlock).toBe(padding)
  leave.finish()
  for (const animation of snapshot.getAnimations()) animation.finish()
  await expect
    .poll(() => frame.querySelector('[data-popup-level-snapshot]'))
    .toBeNull()
  expect(frame.querySelector('[hidden] input')).not.toBeNull()
  expect(popup.offsetHeight).toBe(start)
})

test('PSTK1: two levels return focus to each opener', async () => {
  await render(<WindowStack />)
  await open()
  await userEvent.click(target('profile'))
  await panel('profile')
  expect(document.activeElement).toBe(back())
  expect(back().getAttribute('aria-label')).toBe('Profile — Back to Main')
  await userEvent.keyboard('{Tab}{Enter}')
  await panel('language')
  expect(document.activeElement).toBe(back())
  await userEvent.keyboard(' ')
  await panel('profile')
  expect(document.activeElement).toBe(target('language'))
  await userEvent.click(back())
  await panel('main')
  expect(document.activeElement).toBe(target('profile'))
})
test('Escape during composition preserves the panel and its parent', async () => {
  await render(<WindowStack />)
  await open()
  await userEvent.click(target('profile'))
  await panel('profile')
  await userEvent.click(target('language'))
  await panel('language')
  const field = active().querySelector('input')!
  await userEvent.click(field)
  composeKeys(field, 'Escape')
  expect(document.activeElement).toBe(field)
  expect(active().dataset.panelPage).toBe('language')
  await esc()
  await panel('profile')
  expect(document.activeElement).toBe(target('language'))
})

test('PSTK2: rejected controlled navigation stays put and parent can change the path', async () => {
  const change = vi.fn()
  function Controlled() {
    const [path, setPath] = useState<string[]>([])
    return (
      <>
        <button type="button" onClick={() => setPath(['profile', 'language'])}>
          Jump
        </button>
        <Sample path={path} onPathChange={change} />
      </>
    )
  }
  await render(<Controlled />)
  await userEvent.click(target('profile'))
  expect(change).toHaveBeenCalledWith(['profile'])
  expect(document.activeElement).toBe(target('profile'))
  await panel('main')
  await userEvent.click(document.querySelector('button')!)
  await panel('language')
  await userEvent.click(back())
  expect(change).toHaveBeenLastCalledWith(['profile'])
  await panel('language')
})
test('PSTK3: one scroller restores offset and focus after return', async () => {
  await render(<WindowStack long />)
  await open()
  const body = () =>
    active().querySelector<HTMLElement>('[data-popup-scroller]')!
  body().scrollTop = body().scrollHeight
  const offset = body().scrollTop
  expect(offset).toBeGreaterThan(0)
  const popup = document.querySelector<HTMLElement>('[role=dialog]')!
  expect(popup.scrollHeight).toBeLessThanOrEqual(popup.clientHeight + 1)
  await userEvent.click(target('profile'))
  await panel('profile')
  await userEvent.click(back())
  await panel('main')
  expect(document.activeElement).toBe(target('profile'))
  expect(body().scrollTop).toBeCloseTo(offset, 0)
})
function LongPanels() {
  const title = 'Language for the interface and email notifications'
  return (
    <PanelStack root="main" backLabel={name => 'Back to ' + name} keepMounted>
      <PanelStack.Panel
        id="main"
        title="Personal preferences for your user profile"
      >
        <PanelStack.Item to="language" title={title} value="English" />
      </PanelStack.Panel>
      <PanelStack.Panel id="language" title={title}>
        <input aria-label="Language" />
      </PanelStack.Panel>
    </PanelStack>
  )
}
test('PSTK6: wrapped headings release the body at low height and pin again when space returns', async () => {
  const view = await render(
    <div className="qrl-theme" style={{ width: 200, height: 80 }}>
      <LongPanels />
    </div>,
  )
  const frame = view.container.firstElementChild as HTMLElement
  const page = active()
  const body = page.querySelector<HTMLElement>('[data-popup-scroller]')!
  const title = page.firstElementChild!
  const row = target('language')
  const scrolls = () =>
    [page, body].map(el => el.scrollHeight > el.clientHeight)
  await expect.poll(scrolls).toEqual([true, false])
  for (const el of [page, title, body, row])
    expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth + 1)
  expect(title.clientHeight).toBeGreaterThan(32)
  expect(row.clientHeight).toBeGreaterThan(32)
  const threshold = body.offsetTop - (title as HTMLElement).offsetTop + 32
  frame.style.height = threshold + 'px'
  await expect.poll(scrolls).toEqual([false, true])
  frame.style.height = threshold - 1 + 'px'
  await expect.poll(scrolls).toEqual([true, false])
})
test('PSTK7: a short popover scrolls only its active page and restores the opener', async () => {
  await render(
    <div className="qrl-theme">
      <Popover>
        <Popover.Trigger>
          <Button>Open</Button>
        </Popover.Trigger>
        <Popover.Content label="Settings" width={200} maxHeight={80}>
          <LongPanels />
        </Popover.Content>
      </Popover>
    </div>,
  )
  await open()
  const page = active()
  await expect.poll(() => page.scrollHeight > page.clientHeight).toBe(true)
  const dialog = document.querySelector<HTMLElement>('[role=dialog]')!
  expect(dialog.scrollHeight).toBeLessThanOrEqual(dialog.clientHeight + 1)
  page.scrollTop = page.scrollHeight
  // A pointer click may scroll an oversized row into view before activation.
  let offset = 0
  page.addEventListener(
    'click',
    () => {
      offset = page.scrollTop
    },
    { capture: true, once: true },
  )
  await userEvent.click(target('language'))
  expect(offset).toBeGreaterThan(0)
  await panel('language')
  expect(document.activeElement).toBe(back())
  expect(active().scrollTop).toBe(0)
  await esc()
  await panel('main')
  expect(document.activeElement).toBe(target('language'))
  await expect.poll(() => active().scrollTop).toBeCloseTo(offset, 0)
})
test('Returning from a deep link without an opener keeps focus in the panel', async () => {
  await render(<Sample defaultPath={['profile']} hide />)
  await panel('profile')
  await userEvent.click(back())
  await panel('main')
  expect(active().contains(document.activeElement)).toBe(true)
})
test('PSTK4: Escape closes a nested control, then each panel, then the popover', async () => {
  await render(<WindowStack />)
  await open()
  await userEvent.click(target('profile'))
  await panel('profile')
  await userEvent.click(
    active().querySelector<HTMLButtonElement>('[aria-haspopup="dialog"]')!,
  )
  const count = () => document.querySelectorAll('[role=dialog]').length
  await expect.poll(count).toBe(2)
  await esc()
  await expect.poll(count).toBe(1)
  await panel('profile')
  await userEvent.click(target('language'))
  await panel('language')
  await esc()
  await panel('profile')
  await esc()
  await panel('main')
  await esc()
  await expect.poll(count).toBe(0)
  await open()
  await panel('main')
})
test('PSTK5: keepMounted preserves visited fields outside tab order', async () => {
  for (const keep of [false, true]) {
    const view = await render(<Sample keepMounted={keep} />)
    const field = () => active().querySelector('input')!
    field().value = 'draft'
    await userEvent.click(target('profile'))
    await panel('profile')
    expect(
      document.querySelector('[data-popup-level] [hidden] input') !== null,
    ).toBe(keep)
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(target('language'))
    await userEvent.click(back())
    await panel('main')
    expect(field().value).toBe(keep ? 'draft' : '')
    await view.unmount()
  }
})
