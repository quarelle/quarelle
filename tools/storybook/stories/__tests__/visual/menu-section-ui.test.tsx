import axe from 'axe-core'
import { useState } from 'react'
import { composeStories } from '@storybook/react-vite'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { expect, vi, test, onTestFinished } from 'vitest'
import { Button, Menu, UiLocaleProvider } from '@quarelle/ui'
import * as examples from '../../../../../apps/storybook-ui/stories/UI.Menu.stories'

const menu = () => document.querySelector<HTMLElement>('[role=menu]')
const commands = () =>
  Array.from(menu()?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])
const command = (text: string) =>
  commands().find(item => item.textContent === text)!
async function clickCommand(text: string) {
  await expect.poll(() => command(text)).toBeTruthy()
  await userEvent.click(command(text))
}
const key = async (value: string) => userEvent.keyboard('{' + value + '}')
const focused = async (label: string) =>
  expect.poll(() => document.activeElement?.textContent).toBe(label)
function Example({
  notify,
  retry = true,
}: {
  notify: (value: boolean) => void
  retry?: boolean
}) {
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [checked, setChecked] = useState(false)
  return (
    <>
      <Button onClick={() => setState('error')}>Fail</Button>
      <Menu>
        <Menu.Trigger>
          <Button>Open</Button>
        </Menu.Trigger>
        <Menu.Content backLabel={title => 'Back ' + title}>
          <Menu.Group>
            <Menu.Section id="one" title="File" onOpenChange={notify}>
              <Menu.Section id="two" title="Save">
                <Menu.Item onSelect={() => {}}>PDF</Menu.Item>
              </Menu.Section>
              <Menu.CheckboxItem checked={checked} onCheckedChange={setChecked}>
                Print
              </Menu.CheckboxItem>
            </Menu.Section>
          </Menu.Group>
          <Menu.Section
            id="load"
            title="Load"
            loadingState={state}
            onOpenChange={open => {
              if (open) setState('loading')
            }}
            loadErrorMessage="Unavailable"
            retryLabel="Try again"
            onRetry={retry ? () => setState('idle') : undefined}
          >
            <Menu.Item onSelect={() => {}}>Ready</Menu.Item>
          </Menu.Section>
        </Menu.Content>
      </Menu>
    </>
  )
}
test('MSEC1: enter two sections by keyboard, return one level at a time', async () => {
  const notify = vi.fn()
  const view = await render(<Example notify={notify} />)
  const trigger = view.container.querySelectorAll('button')[1]
  trigger.focus()
  await key('Enter')
  await focused('File')
  await key('ArrowRight')
  await focused('Save')
  expect(notify).toHaveBeenCalledWith(true)
  expect(commands()[0].getAttribute('aria-label')).toBe('Back File')
  await key('Enter')
  await focused('PDF')
  await key('ArrowLeft')
  await focused('Save')
  await key('Escape')
  await focused('File')
  expect(notify.mock.calls).toEqual([[true], [false]])
  await key('Escape')
  await expect.poll(menu).toBeNull()
  expect(document.activeElement).toBe(trigger)
})
test('MSEC2: loading keeps back available, failure retries only with a handler', async () => {
  for (const retry of [true, false]) {
    const view = await render(<Example notify={() => {}} retry={retry} />)
    const [fail, trigger] = view.container.querySelectorAll('button')
    await userEvent.click(trigger)
    await clickCommand('Load')
    await expect
      .poll(() => !!menu()?.querySelector('[data-menu-skeleton]'))
      .toBe(true)
    await key('Escape')
    await focused('Load')
    await key('Enter')
    await expect.poll(() => !!menu()?.matches('[aria-busy=true]')).toBe(true)
    fail.click()
    if (retry) {
      await focused('Try again')
      expect(menu()?.querySelector('[data-stub-title]')?.textContent).toBe(
        'Unavailable',
      )
      expect(command('Try again').tagName).toBe('BUTTON')
      await key('ArrowUp')
      await focused('Load')
      await key('ArrowDown')
      await focused('Try again')
      const { violations } = await axe.run(menu()!, {
        runOnly: ['aria-required-children', 'aria-required-parent'],
      })
      expect(violations.map(rule => rule.id)).toEqual([])
      await key('Enter')
      await focused('Ready')
    } else {
      await expect
        .poll(() => document.querySelector('[role=alert]')?.textContent)
        .toBe('Unavailable')
      expect(menu()?.querySelector('[data-section-error]')?.textContent).toBe(
        'Unavailable',
      )
      expect(commands()).toHaveLength(1)
      const { violations } = await axe.run(menu()!, {
        runOnly: ['aria-required-children', 'aria-required-parent'],
      })
      expect(violations.map(rule => rule.id)).toEqual([])
    }
    await userEvent.click(commands()[0])
    await focused('Load')
    await key('Escape')
    await expect.poll(menu).toBeNull()
    await view.unmount()
  }
})
test('MSEC3: checkbox stays open, command closes and resets the path', async () => {
  const notify = vi.fn()
  const view = await render(<Example notify={notify} />)
  const trigger = view.container.querySelectorAll('button')[1]
  await userEvent.click(trigger)
  await clickCommand('File')
  await clickCommand('Print')
  expect(command('Print').getAttribute('aria-checked')).toBe('true')
  await clickCommand('Save')
  await clickCommand('PDF')
  await expect.poll(menu).toBeNull()
  await expect.poll(() => notify.mock.calls).toEqual([[true], [false]])
  await userEvent.click(trigger)
  await expect.poll(() => !!command('Load')).toBe(true)
})
test('Menu section scrolls under a fixed back command and clears both fades after resize', async () => {
  const view = await render(
    <Menu>
      <Menu.Trigger>
        <Button>Open</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Section id="many" title="Many">
          {Array.from({ length: 8 }, (_, index) => (
            <Menu.Item key={index} onSelect={() => {}}>
              {String(index)}
            </Menu.Item>
          ))}
        </Menu.Section>
      </Menu.Content>
    </Menu>,
  )
  await userEvent.click(view.container.querySelector('button')!)
  await clickCommand('Many')
  await focused('0')
  const popup = menu()!
  popup.style.setProperty('--qrl-comp-popup-surface-max-height', '150px')
  const list = command('7').closest<HTMLElement>('[data-popup-scroller]')!
  const fades = () => [
    list.hasAttribute('data-fade-top'),
    list.hasAttribute('data-fade-bottom'),
  ]
  await expect.poll(fades).toEqual([false, true])
  expect(getComputedStyle(list).maskImage).not.toBe('none')
  const back = commands()[0]
  const top = back.offsetTop
  await key('End')
  await focused('7')
  await expect.poll(fades).toEqual([true, false])
  expect(back.offsetTop).toBe(top)
  expect(popup.scrollTop).toBe(0)
  const lastEdge = () =>
    command('7').getBoundingClientRect().bottom -
    popup.getBoundingClientRect().bottom
  await expect.poll(lastEdge).toBeLessThanOrEqual(1)
  popup.style.removeProperty('--qrl-comp-popup-surface-max-height')
  await expect.poll(fades).toEqual([false, false])
  const width = window.innerWidth
  const height = window.innerHeight
  onTestFinished(() => page.viewport(width, height))
  await page.viewport(360, 220)
  await expect
    .poll(() => list.scrollHeight - list.clientHeight)
    .toBeGreaterThan(0)
  list.scrollTop = list.scrollHeight
  await expect.poll(lastEdge).toBeLessThanOrEqual(1)
  await key('Escape')
  await focused('Many')
})

function LiveMenu({
  mode = 'normal',
  lang = 'en',
  notify,
  controlled,
  disabled = false,
}: {
  mode?:
    'normal' | 'plain' | 'removed' | 'moved' | 'disabled' | 'loading' | 'error'
  lang?: 'ru' | 'en'
  notify?: (id: string, open: boolean) => void
  controlled?: boolean
  disabled?: boolean
}) {
  const branch = (
    <Menu.Section
      id="export"
      title="Export"
      disabled={mode === 'disabled'}
      onOpenChange={v => notify?.('export', v)}
    >
      <Menu.Item onSelect={() => {}}>PDF</Menu.Item>
    </Menu.Section>
  )
  return (
    <UiLocaleProvider lang={lang}>
      <div data-host="" style={{ height: 130, overflow: 'auto' }}>
        <Menu open={controlled}>
          <Menu.Trigger>
            <button disabled={disabled}>Tools</button>
          </Menu.Trigger>
          <Menu.Content>
            {mode !== 'plain' && (
              <Menu.Section
                id="file"
                title="File"
                onOpenChange={v => notify?.('file', v)}
                loadingState={
                  mode === 'error' || mode === 'loading' ? mode : 'idle'
                }
              >
                {mode !== 'removed' && mode !== 'moved' && branch}
                <Menu.Item onSelect={() => {}}>Print</Menu.Item>
              </Menu.Section>
            )}
            {mode === 'moved' && branch}
            <Menu.Item key="copy" onSelect={() => {}}>
              Copy
            </Menu.Item>
          </Menu.Content>
        </Menu>
        <button>Next</button>
        <div style={{ height: 700 }} />
      </div>
    </UiLocaleProvider>
  )
}
async function openFile(container: HTMLElement) {
  container.querySelector('button')!.focus()
  await key('Enter')
  await focused('File')
  await key('ArrowRight')
  await focused('Export')
}
test('MSEC5: closing ends the path before exit, reopening begins at root', async () => {
  const notify = vi.fn()
  const view = await render(<LiveMenu notify={notify} />)
  await openFile(view.container)
  await key('Enter')
  await focused('PDF')
  const panel = menu()!
  panel.style.transitionDuration = '5s'
  await key('Enter')
  await expect.poll(() => panel.inert).toBe(true)
  expect(notify.mock.calls).toEqual([
    ['file', true],
    ['export', true],
    ['export', false],
    ['file', false],
  ])
  expect(panel.textContent).toContain('PDF')
  await key('Enter')
  await focused('File')
  expect(command('Copy')).toBeTruthy()
  expect(command('PDF')).toBeUndefined()
  expect(notify).toHaveBeenCalledTimes(4)
})

test('controlled menu can decline closing a section command', async () => {
  const notify = vi.fn()
  const view = await render(<LiveMenu controlled={false} notify={notify} />)
  view.container.querySelector('button')!.focus()
  await view.rerender(<LiveMenu controlled notify={notify} />)
  await expect.poll(() => command('File')).toBeTruthy()
  await clickCommand('File')
  await focused('Export')
  await key('Enter')
  await focused('PDF')
  await key('Enter')
  await focused('PDF')
  expect(notify).toHaveBeenCalledTimes(2)
  await view.rerender(<LiveMenu controlled={false} notify={notify} />)
  await expect.poll(() => notify.mock.calls.length).toBe(4)
})

test('MSEC6: only the reachable path survives tree updates and late results', async () => {
  for (const mode of [
    'removed',
    'moved',
    'disabled',
    'loading',
    'error',
  ] as const) {
    const notify = vi.fn()
    const view = await render(<LiveMenu notify={notify} />)
    await openFile(view.container)
    await key('ArrowRight')
    await focused('PDF')
    await view.rerender(<LiveMenu mode={mode} notify={notify} />)
    await focused(mode === 'loading' || mode === 'error' ? 'File' : 'Print')
    expect(command('PDF')).toBeUndefined()
    expect(notify.mock.calls).toEqual([
      ['file', true],
      ['export', true],
      ['export', false],
    ])
    await view.rerender(<LiveMenu notify={notify} />)
    expect(command('Export')).toBeTruthy()
    expect(command('PDF')).toBeUndefined()
    await key('Escape')
    await focused('File')
    expect(command('Copy')).toBeTruthy()
    await key('Escape')
    await expect.poll(menu).toBeNull()
    await view.unmount()
  }
})
test('MSEC7: changing sections preserves root item, language and focus', async () => {
  const view = await render(<LiveMenu mode="plain" lang="ru" />)
  view.container.querySelector('button')!.focus()
  await key('Enter')
  await focused('Copy')
  const copy = command('Copy')
  const panel = menu()!
  expect(panel.lang).toBe('ru')
  await view.rerender(<LiveMenu />)
  expect(menu()).toBe(panel)
  expect(panel.lang).toBe('en')
  expect(document.activeElement).toBe(copy)
  await view.rerender(<LiveMenu mode="plain" />)
  expect(command('Copy')).toBe(copy)
  expect(document.activeElement).toBe(copy)
})
test('MSEC8: menu names the active level and localizes the back action', async () => {
  const view = await render(<LiveMenu />)
  await openFile(view.container)
  expect(menu()).toHaveAccessibleName('File')
  expect(commands()[0]).toHaveAccessibleName(/Back.*File/)
  await view.rerender(<LiveMenu lang="ru" />)
  expect(commands()[0]).toHaveAccessibleName(/Назад.*File/)
  await key('Escape')
  await focused('File')
  expect(menu()).toHaveAccessibleName('Tools')
})
test('MSEC9: disabled and scrolled away triggers use the shared focus policy', async () => {
  const view = await render(<LiveMenu />)
  await openFile(view.container)
  const host = view.container.querySelector<HTMLElement>('[data-host]')!
  host.scrollTop = 370
  const offset = host.scrollTop
  await expect.poll(menu).toBeNull()
  expect(document.activeElement).toBe(host)
  expect(host.scrollTop).toBe(offset)
  host.scrollTop = 0
  await openFile(view.container)
  await view.rerender(<LiveMenu disabled />)
  await key('Escape')
  await focused('File')
  await key('Escape')
  await expect.poll(menu).toBeNull()
  await focused('Next')
})

test('Menu stories propagate their language through the portal when a section disappears', async () => {
  const { MenuSectionChanges } = composeStories(examples, {
    initialGlobals: { locale: 'ru' },
  })
  const view = await render(<MenuSectionChanges />)
  view.container.querySelector('button')!.focus()
  await key('Enter')
  await focused('Избранное')
  await key('Enter')
  await focused('Открепить отчёт')
  expect(menu()?.lang).toBe('ru')
  expect(commands()[0]).toHaveAccessibleName(/Назад.*Избранное/)
  await key('Enter')
  await focused('Закрепить отчёт')
  expect(menu()?.lang).toBe('ru')
  await key('Enter')
  expect(command('Избранное')).toBeTruthy()
  expect(command('Открепить отчёт')).toBeUndefined()
})
