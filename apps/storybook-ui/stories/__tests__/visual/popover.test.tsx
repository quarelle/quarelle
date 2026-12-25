import { composeStories } from '@storybook/react-vite'
import { createRef, useState } from 'react'
import { renderToString } from 'react-dom/server'
import { render } from 'vitest-browser-react'
import { userEvent, page } from 'vitest/browser'
import { expect, test, onTestFinished } from 'vitest'
import {
  Button,
  Popover,
  Tooltip,
  UiPortalProvider,
  useUiPortalContainer,
} from '@quarelle/ui'
import * as stories from '../../UI.Popover.stories'

const {
  PopoverFocusReturn,
  PopoverNested,
  PopoverVariants,
  PopoverForm,
  PopoverSizing,
  PopoverLongLabel,
} = composeStories(stories)
test('Nested and sibling portal providers isolate floating content', async () => {
  const parent = document.createElement('div')
  const sibling = document.createElement('div')
  document.body.append(parent, sibling)
  onTestFinished(() => {
    parent.remove()
    sibling.remove()
  })
  const inner = createRef<HTMLDivElement>()
  function Probe({ name }: { name: string }) {
    const host = useUiPortalContainer()
    const hosts = [parent, sibling, inner]
    const index = hosts.findIndex(value => value === host)
    return (
      <output data-testid={name}>
        {['parent', 'sibling', 'inner'][index] ?? 'missing'}
      </output>
    )
  }
  const screen = await render(
    <>
      <div ref={inner} />
      <UiPortalProvider value={parent}>
        <Probe name="outer" />
        <UiPortalProvider value={inner}>
          <Probe name="nested" />
          <Popover defaultOpen>
            <Popover.Trigger>
              <button>Details</button>
            </Popover.Trigger>
            <Popover.Content label="Booking">
              <Popover.Close>
                <button>Dismiss booking</button>
              </Popover.Close>
            </Popover.Content>
          </Popover>
        </UiPortalProvider>
      </UiPortalProvider>
      <UiPortalProvider value={sibling}>
        <Probe name="peer" />
        <Tooltip open title="Separate hint">
          <button style={{ marginInlineStart: 220 }}>Help</button>
        </Tooltip>
      </UiPortalProvider>
    </>,
  )
  await expect.element(screen.getByTestId('outer')).toHaveTextContent('parent')
  await expect.element(screen.getByTestId('nested')).toHaveTextContent('inner')
  await expect.element(screen.getByTestId('peer')).toHaveTextContent('sibling')
  const panel = () => inner.current?.querySelector('[role=dialog]')
  const hint = () => sibling.querySelector('[role=tooltip]')
  await expect.poll(() => panel()?.textContent).toContain('Dismiss booking')
  await expect.poll(() => hint()?.textContent).toContain('Separate hint')
  expect(parent.childElementCount).toBe(0)
  const original = hint()
  await userEvent.click(panel()!.querySelector('button')!)
  await expect.poll(panel).toBeNull()
  expect(hint()).toBe(original)
  await screen.unmount()
})

const panels = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'))
const count = async (n: number) => expect.poll(() => panels().length).toBe(n)
function Demo({
  disabled,
  defaultOpen = false,
  open,
  onOpenChange,
}: {
  disabled?: boolean
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (value: boolean) => void
}) {
  return (
    <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Popover.Trigger>
        <Button disabled={disabled}>Details</Button>
      </Popover.Trigger>
      <Popover.Content label="Booking" width="trigger">
        <Popover.Close>
          <Button>Close</Button>
        </Popover.Close>
      </Popover.Content>
    </Popover>
  )
}

test('POV1: one trigger opens by pointer, Enter and Space, disabled stays closed', async () => {
  const view = await render(<Demo />)
  const trigger = view.container.querySelector('button')!
  expect(trigger.textContent).toBe('Details')
  expect(trigger.querySelector('button')).toBeNull()
  await userEvent.click(trigger)
  await count(1)
  expect(panels()[0].getAttribute('aria-label')).toBe('Booking')
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  await userEvent.click(panels()[0].querySelector('button')!)
  await count(0)
  trigger.focus()
  await userEvent.keyboard('{Enter}')
  await count(1)
  await userEvent.keyboard('{Escape}')
  await count(0)
  trigger.focus()
  await userEvent.keyboard(' ')
  await count(1)
  await userEvent.keyboard('{Escape}')
  await count(0)
  await view.rerender(<Demo disabled />)
  trigger.click()
  expect(panels()).toHaveLength(0)
})
function External() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Demo open={open} onOpenChange={setOpen} />
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <button type="button">Outside</button>
    </>
  )
}
test('POV2: external state, outside click, close and initial visibility', async () => {
  const view = await render(<External />)
  const [trigger, open, outside] = view.container.querySelectorAll('button')
  await userEvent.click(open)
  await count(1)
  await userEvent.click(outside)
  await count(0)
  expect(document.activeElement).toBe(outside)
  await userEvent.click(trigger)
  await count(1)
  await userEvent.click(panels()[0].querySelector('button')!)
  await count(0)
  await view.unmount()
  await render(<Demo defaultOpen />)
  await count(1)
})
test('POV3: trigger width, numeric limits and collision handling', async () => {
  const { innerWidth, innerHeight } = window
  onTestFinished(() => page.viewport(innerWidth, innerHeight))
  await page.viewport(360, 320)
  const view = await render(<Demo />)
  const trigger = view.container.querySelector('button')!
  await userEvent.click(trigger)
  await count(1)
  await expect.poll(() => panels()[0].offsetWidth).toBe(trigger.offsetWidth)
  await view.unmount()
  await render(
    <Popover defaultOpen>
      <Popover.Trigger>
        <Button>Details</Button>
      </Popover.Trigger>
      <Popover.Content label="Times" side="top" width={270} maxHeight={96}>
        <div style={{ height: 350 }}>Hours</div>
      </Popover.Content>
    </Popover>,
  )
  await expect.poll(() => panels()[0]?.getAttribute('data-side')).toBe('bottom')
  const panel = panels()[0]
  expect(panel.offsetWidth).toBe(270)
  expect(panel.offsetHeight).toBe(96)
  expect(panel.scrollHeight).toBe(panel.clientHeight)
  const body = panel.querySelector<HTMLElement>('[data-popover-body]')!
  const bounds = panel.getBoundingClientRect()
  const viewport = body.getBoundingClientRect()
  expect(viewport.top).toBeGreaterThan(bounds.top)
  expect(viewport.bottom).toBeLessThan(bounds.bottom)
  expect(viewport.right).toBeLessThan(bounds.right)
  expect(body.hasAttribute('data-fade-bottom')).toBe(true)
  body.scrollTop = body.scrollHeight
  await expect.poll(() => body.hasAttribute('data-fade-top')).toBe(true)
  expect(body.hasAttribute('data-fade-bottom')).toBe(false)
  await page.viewport(210, 280)
  await expect
    .poll(() => panel.getBoundingClientRect().right)
    .toBeLessThanOrEqual(210)
})
test('POV4: Tab moves inside and Escape dismisses one layer at a time', async () => {
  const view = await render(<PopoverNested />)
  const outer = view.container.querySelector('button')!
  await userEvent.click(outer)
  await count(1)
  const [child, close] = panels()[0].querySelectorAll('button')
  child.focus()
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(close)
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  expect(document.activeElement).toBe(child)
  await userEvent.keyboard('{Enter}')
  await count(2)
  await userEvent.keyboard('{Escape}')
  await count(1)
  await expect.poll(() => document.activeElement === child).toBe(true)
  await userEvent.keyboard('{Escape}')
  await count(0)
  await expect.poll(() => document.activeElement === outer).toBe(true)
})
test('POV5: Escape reverts the field before closing the panel', async () => {
  const view = await render(<PopoverForm />)
  await userEvent.click(view.container.querySelector('button')!)
  await count(1)
  const dialog = panels()[0]
  const field = dialog.querySelector('input')!
  const original = field.value
  await userEvent.fill(field, 'Review')
  expect(panels()[0]).toBe(dialog)
  await userEvent.keyboard('{Escape}')
  expect(field.value).toBe(original)
  expect(panels()[0]).toBe(dialog)
  await userEvent.keyboard('{Escape}')
  await count(0)
})

function expectPanelInsets(dialog: HTMLElement, element: Element, inset = 12) {
  const panel = dialog.getBoundingClientRect()
  const scale = panel.width / dialog.offsetWidth
  const rect = element.getBoundingClientRect()
  expect((rect.left - panel.left) / scale).toBeCloseTo(inset, 0)
  expect((panel.right - rect.right) / scale).toBeCloseTo(inset, 0)
}

test('POC1: optional title and footer, accessible name from the title or label', async () => {
  const view = await render(<PopoverVariants />)
  const buttons = view.container.querySelectorAll('button')
  expect(buttons).toHaveLength(4)
  for (const [index, button] of Array.from(buttons).entries()) {
    await userEvent.click(button)
    await count(1)
    const dialog = panels()[0]
    expect(getComputedStyle(dialog).padding).toBe('0px')
    const title = dialog.querySelector('[data-popup-level-title]')
    expect(Boolean(title)).toBe(index % 2 === 1)
    expect(Boolean(dialog.querySelector('[data-popup-footer]'))).toBe(
      index >= 2,
    )
    const body = dialog.querySelector('[data-popover-body]')
    expectPanelInsets(dialog, body!.firstElementChild!)
    if (title) {
      expect(title.id).toBeTruthy()
      expect(dialog.getAttribute('aria-labelledby')).toBe(title.id)
    } else expect(dialog.getAttribute('aria-label')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await count(0)
  }
})
test('POC2: scrolling keeps title and footer visible and makes actions reachable at critical height', async () => {
  const view = await render(<PopoverSizing />)
  await userEvent.click(view.container.querySelector('button')!)
  await count(1)
  const dialog = panels()[0]
  const header = dialog.querySelector<HTMLElement>('[data-popup-level-title]')!
  const footer = dialog.querySelector<HTMLElement>('[data-popup-footer]')!
  const body = header.nextElementSibling as HTMLElement
  const panel = header.parentElement!
  await expect.poll(() => body.hasAttribute('data-fade-bottom')).toBe(true)
  expect(panel.scrollHeight).toBe(panel.clientHeight)
  expectPanelInsets(dialog, body.firstElementChild!)
  const scrollbarInset = () =>
    dialog.getBoundingClientRect().right - body.getBoundingClientRect().right
  expect(Math.round(scrollbarInset())).toBe(4)
  dialog.style.setProperty('--qrl-comp-popover-scroll-inset', '2px')
  expect(Math.round(scrollbarInset())).toBe(2)
  expectPanelInsets(dialog, body.firstElementChild!)
  const top = header.offsetTop,
    bottom = footer.offsetTop
  body.scrollTop = body.scrollHeight
  await expect.poll(() => body.hasAttribute('data-fade-bottom')).toBe(false)
  expect(body.scrollTop).toBeGreaterThan(0)
  expect(header.offsetTop).toBe(top)
  expect(footer.offsetTop).toBe(bottom)
  expect(body.scrollWidth).toBe(body.clientWidth)
  dialog.style.maxHeight = '76px'
  expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight)
  panel.scrollTop = panel.scrollHeight
  expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    dialog.getBoundingClientRect().bottom + 1,
  )
})
test('POC5: long titles and actions wrap without horizontal scrolling', async () => {
  const view = await render(<PopoverLongLabel />)
  const triggers = view.container.querySelectorAll('button')
  for (const index of [0, 1]) {
    await userEvent.click(triggers[index])
    await count(1)
    const dialog = panels()[0]
    const title = dialog.querySelector<HTMLElement>('[data-popup-level-title]')!
    const footer = dialog.querySelector<HTMLElement>('[data-popup-footer]')!
    const [cancel, save] = footer.querySelectorAll('button')
    await expect.poll(() => save.offsetTop > cancel.offsetTop).toBe(index === 1)
    const gap = () => {
      const first = cancel.getBoundingClientRect()
      const second = save.getBoundingClientRect()
      return index === 1 ? second.top - first.bottom : second.left - first.right
    }
    await expect.poll(gap).toBeCloseTo(8, 1)
    footer.style.setProperty('--qrl-comp-popup-padding', '6px')
    expect(getComputedStyle(footer).gap).toBe('8px')
    footer.style.removeProperty('--qrl-comp-popup-padding')
    if (index === 1) {
      expect(title.offsetHeight).toBeGreaterThan(32)
      const body = title.nextElementSibling!
      await expect.poll(() => body.scrollHeight > body.clientHeight).toBe(true)
      dialog.style.maxHeight = '190px'
      dialog.style.setProperty('--qrl-comp-button-font-size', '20px')
      dialog.style.setProperty('--qrl-comp-popup-title-font-size', '20px')
      await expect.poll(() => body.scrollHeight > body.clientHeight).toBe(false)
      expect(title.parentElement!.scrollHeight).toBeGreaterThan(
        title.parentElement!.clientHeight,
      )
    }
    for (const element of [
      dialog,
      title.parentElement!,
      title,
      footer,
      cancel,
      save,
    ]) {
      expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth + 1)
    }
    await userEvent.keyboard('{Escape}')
    await count(0)
  }
})

test('POC6: a low panel takes over scrolling and gives it back to the body', async () => {
  const view = await render(<PopoverSizing />)
  await userEvent.click(view.container.querySelector('button')!)
  await count(1)
  const dialog = panels()[0]
  const footer = dialog.querySelector<HTMLElement>('[data-popup-footer]')!
  const panel = footer.parentElement!
  const body = footer.previousElementSibling as HTMLElement
  const action = footer.querySelector('button')!
  action.focus()
  const scrolls = () =>
    [panel, body].map(el => el.scrollHeight > el.clientHeight)
  await expect.poll(scrolls).toEqual([false, true])
  dialog.style.maxHeight = '76px'
  await expect.poll(scrolls).toEqual([true, false])
  expect(action.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    dialog.getBoundingClientRect().bottom + 1,
  )
  dialog.style.maxHeight = '300px'
  await expect.poll(scrolls).toEqual([false, true])
  expect(document.activeElement).toBe(action)
})

test('POC3: Tab to actions, dismiss draft and save a meeting name', async () => {
  const view = await render(<PopoverForm />)
  const trigger = view.container.querySelector('button')!
  const open = async () => {
    await userEvent.click(trigger)
    await count(1)
    return panels()[0].querySelector('input')!
  }
  const input = await open()
  await userEvent.fill(input, 'Draft')
  const body = panels()[0].querySelector(
    '[data-popup-level-title]',
  )!.nextElementSibling!
  const bounds = body.getBoundingClientRect()
  const dialog = panels()[0]
  const frame = input.closest('[data-field-frame]') ?? input
  expectPanelInsets(dialog, frame)
  const title = dialog.querySelector('[data-popup-level-title]')!
  expectPanelInsets(dialog, title.firstElementChild!)
  const field = frame.getBoundingClientRect()
  expect(field.left).toBeGreaterThan(bounds.left)
  expect(field.right).toBeLessThan(bounds.right)
  await userEvent.keyboard('{Tab}')
  const [cancel, save] = panels()[0].querySelectorAll(
    '[data-popup-footer] button',
  )
  expect(
    Math.round(
      dialog.getBoundingClientRect().right - save.getBoundingClientRect().right,
    ),
  ).toBe(12)
  dialog.style.setProperty('--qrl-comp-popup-item-padding-x', '10px')
  dialog.style.setProperty('--qrl-comp-popup-surface-padding', '7px')
  expectPanelInsets(dialog, frame)
  expectPanelInsets(dialog, title.firstElementChild!)
  dialog.style.setProperty('--qrl-comp-popover-padding-x', '14px')
  expect(getComputedStyle(save.parentElement!).paddingInlineEnd).toBe('14px')
  expectPanelInsets(dialog, frame, 14)
  expectPanelInsets(dialog, title.firstElementChild!, 14)
  expect(document.activeElement).toBe(cancel)
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(save)
  await userEvent.keyboard('{Escape}')
  await count(0)
  await expect.poll(() => document.activeElement === trigger).toBe(true)
  const next = await open()
  expect(next.value).toBe('')
  await userEvent.fill(next, 'Design review')
  await userEvent.click(panels()[0].querySelectorAll('button')[1])
  await count(0)
  expect(trigger.textContent).toContain('Design review')
})

test('POC4: updating the body preserves focus on the footer action', async () => {
  const panel = (text: string) => (
    <Popover defaultOpen>
      <Popover.Trigger>
        <Button>Meeting</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Popover.Header>Meeting</Popover.Header>
        <Popover.Body>{text}</Popover.Body>
        <Popover.Footer>
          <Popover.Close>
            <Button>Close</Button>
          </Popover.Close>
        </Popover.Footer>
      </Popover.Content>
    </Popover>
  )
  const view = await render(panel('14:30'))
  await count(1)
  const close = panels()[0].querySelector<HTMLButtonElement>(
    '[data-popup-footer] button',
  )!
  close.focus()
  await view.rerender(panel('15:00'))
  expect(panels()[0].textContent).toContain('15:00')
  expect(document.activeElement).toBe(close)
  await userEvent.keyboard('{Enter}')
  await count(0)
})

function ChangingPanel({
  header,
  footer,
  explicit,
}: {
  header?: boolean
  footer?: boolean
  explicit: boolean
}) {
  const input = <input defaultValue="test" />
  return (
    <Popover defaultOpen>
      <Popover.Trigger>
        <button>Open</button>
      </Popover.Trigger>
      <Popover.Content label="Edit">
        {header && <Popover.Header>Title</Popover.Header>}
        {explicit ? <Popover.Body>{input}</Popover.Body> : input}
        {footer && (
          <Popover.Footer>
            <button>Save</button>
          </Popover.Footer>
        )}
      </Popover.Content>
    </Popover>
  )
}

test('POV6: changing sections keeps both body modes, selection and focus', async () => {
  for (const explicit of [true, false]) {
    const view = await render(<ChangingPanel explicit={explicit} />)
    await count(1)
    const input = panels()[0].querySelector('input')!
    await userEvent.fill(input, 'draft')
    input.setSelectionRange(1, 3)
    for (const parts of [
      { footer: true },
      { header: true, footer: true },
      { header: true },
      {},
    ]) {
      await view.rerender(<ChangingPanel explicit={explicit} {...parts} />)
      expect(panels()[0].querySelector('input')).toBe(input)
      expect(document.activeElement).toBe(input)
      expect([input.value, input.selectionStart, input.selectionEnd]).toEqual([
        'draft',
        1,
        3,
      ])
    }
    await view.unmount()
  }
})

test('POV7: local height can tighten but never relax the theme cap', async () => {
  const example = (maxHeight?: number) => (
    <Popover defaultOpen>
      <Popover.Trigger>
        <button>Open</button>
      </Popover.Trigger>
      <Popover.Content label="Size" maxHeight={maxHeight}>
        <div style={{ height: 350 }} />
      </Popover.Content>
    </Popover>
  )
  const view = await render(example(136))
  await count(1)
  const panel = panels()[0]
  await expect.poll(() => panel.offsetHeight).toBe(136)
  panel.style.setProperty('--qrl-comp-popup-surface-max-height', '85px')
  await expect.poll(() => panel.offsetHeight).toBe(85)
  await view.rerender(example(68))
  await expect.poll(() => panel.offsetHeight).toBe(68)
  await view.rerender(example())
  await expect.poll(() => panel.offsetHeight).toBe(85)
})

function ScrollingPanel({
  disabled,
  deny,
  request,
  previous,
  next,
}: {
  disabled?: boolean
  deny?: boolean
  request?: (open: boolean) => void
  previous?: boolean
  next?: boolean
}) {
  return (
    <div data-scroll-host="" style={{ height: 110, overflow: 'auto' }}>
      {previous && <button>Previous</button>}
      <Popover
        open={deny ? true : undefined}
        defaultOpen={!deny}
        onOpenChange={request}
      >
        <Popover.Trigger>
          <button disabled={disabled}>Open</button>
        </Popover.Trigger>
        <Popover.Content label="Edit">
          <input />
        </Popover.Content>
      </Popover>
      {next && <button>Next</button>}
      <div style={{ height: 700 }} />
    </div>
  )
}

test('POV8: fully hidden anchor closes once without scrolling back or overriding controlled state', async () => {
  for (const deny of [false, true]) {
    const requests: boolean[] = []
    const view = await render(
      <ScrollingPanel deny={deny} request={open => requests.push(open)} />,
    )
    await count(1)
    const host =
      view.container.querySelector<HTMLElement>('[data-scroll-host]')!
    const input = panels()[0].querySelector('input')!
    await expect.poll(() => document.activeElement === input).toBe(true)
    host.scrollTop = 5
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    )
    expect(requests).toEqual([])
    host.scrollTop = 390
    const scrolled = host.scrollTop
    await expect.poll(() => requests).toEqual([false])
    if (deny) {
      expect(document.activeElement).toBe(input)
      expect(panels()[0].inert).toBe(false)
    } else {
      await count(0)
      expect(document.activeElement).toBe(host)
    }
    expect(host.scrollTop).toBe(scrolled)
    expect(requests).toEqual([false])
    await view.unmount()
  }
})

test('POV9: disabled trigger falls back to next, previous, then container', async () => {
  for (const siblings of [
    { previous: true, next: true },
    { previous: true },
    {},
  ]) {
    const view = await render(<ScrollingPanel {...siblings} />)
    await count(1)
    const host =
      view.container.querySelector<HTMLElement>('[data-scroll-host]')!
    const buttons = host.querySelectorAll('button')
    const target = siblings.next
      ? buttons[2]
      : siblings.previous
        ? buttons[0]
        : host
    await expect
      .poll(() => panels()[0].contains(document.activeElement))
      .toBe(true)
    await view.rerender(<ScrollingPanel disabled {...siblings} />)
    await userEvent.keyboard('{Escape}')
    await count(0)
    expect(document.activeElement).toBe(target)
    await view.unmount()
  }
})

test('POV10: an empty direct header requires a separate name', async () => {
  const panel = (label?: string) => (
    <Popover defaultOpen>
      <Popover.Trigger>
        <button>Open</button>
      </Popover.Trigger>
      <Popover.Content label={label}>
        <Popover.Header> </Popover.Header>
        Details
      </Popover.Content>
    </Popover>
  )
  expect(() => renderToString(panel())).toThrow(/requires a label/)
  await render(panel('Details'))
  await count(1)
  expect(panels()[0]).toHaveAccessibleName('Details')
  expect(panels()[0].querySelector('[data-popup-level-title]')).toBeNull()
})

test('POV11: booking moves focus from the panel to the reset action', async () => {
  const view = await render(<PopoverFocusReturn />)
  const [trigger, reset] = view.container.querySelectorAll('button')
  await userEvent.click(trigger)
  await count(1)
  await userEvent.click(panels()[0].querySelector('button')!)
  await count(0)
  expect(document.activeElement).toBe(reset)
  await userEvent.click(reset)
  await userEvent.click(trigger)
  await count(1)
  const region = view.container.querySelector<HTMLElement>('[role="region"]')!
  await expect
    .poll(() => panels()[0].contains(document.activeElement))
    .toBe(true)
  region.scrollTop = 150
  await count(0)
  expect(document.activeElement).toBe(region)
  expect(region.scrollTop).toBe(150)
})

test('disabled trigger does not override focus from an outside click', async () => {
  const panel = (disabled: boolean) => (
    <>
      <ScrollingPanel disabled={disabled} next />
      <input aria-label="Outside" />
    </>
  )
  const view = await render(panel(false))
  await count(1)
  await expect
    .poll(() => panels()[0].contains(document.activeElement))
    .toBe(true)
  await view.rerender(panel(true))
  const outside = view.container.querySelector('input')!
  await userEvent.click(outside)
  await count(0)
  expect(document.activeElement).toBe(outside)
})
