import { composeKeys } from '../composition'
import { forwardRef, useState } from 'react'
import { test, expect, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { type UiRoleProps } from '@quarelle/core'
import {
  PanelStack,
  TextAreaPopover,
  TextArea,
  type TextAreaProps,
} from '@quarelle/ui'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'
import '../../../../../libs/ui/theme/src/theme.css'

function Sample({
  commit,
  readOnly,
  disabled,
}: {
  commit: (v: string) => void
  readOnly?: boolean
  disabled?: boolean
}) {
  const [value, setValue] = useState('A')
  return (
    <div className="qrl-theme" style={{ width: 160 }}>
      <TextAreaPopover
        label="Notes"
        value={value}
        onValueChange={setValue}
        onValueCommitted={commit}
        width={280}
        maxHeight={210}
        rows={4}
        readOnly={readOnly}
        disabled={disabled}
      />
      <button style={{ position: 'fixed', right: 20, top: 10 }} type="button">
        Outside
      </button>
    </div>
  )
}
const area = () => document.querySelector('textarea')
const dialog = () => document.querySelector<HTMLElement>('[role=dialog]')
async function open(trigger: HTMLButtonElement) {
  await userEvent.click(trigger)
  await expect
    .poll(() => area() !== null && area() === document.activeElement)
    .toBe(true)
}
test('Escape dismisses the editor before leaving its PanelStack section', async () => {
  const commit = vi.fn()
  const view = await render(
    <PanelStack root="main" defaultPath={['notes']} backLabel={s => s}>
      <PanelStack.Panel id="main" title="Main">
        <PanelStack.Item to="notes" title="Open notes" />
      </PanelStack.Panel>
      <PanelStack.Panel id="notes" title="Notes">
        <Sample commit={commit} />
      </PanelStack.Panel>
    </PanelStack>,
  )
  const trigger = view.container.querySelector<HTMLButtonElement>(
    'button[id$="-button"]',
  )!
  await open(trigger)
  await userEvent.keyboard('{End}B')
  expect(area()?.value).toBe('AB')
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger)
  expect(trigger.textContent).toBe('A')
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => view.container.textContent).toContain('Open notes')
  expect(commit).not.toHaveBeenCalled()
})

test('UIREV1: Escape from the panel cancels the entire session', async () => {
  const commit = vi.fn()
  const view = await render(<Sample commit={commit} />)
  const trigger = view.container.querySelector('button')!
  await open(trigger)
  await userEvent.keyboard('{End}B')
  // Base UI defers the end of IME composition in WebKit. The panel Escape is a separate keypress.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  try {
    composeKeys(area()!, 'Escape')
    vi.runOnlyPendingTimers()
  } finally {
    vi.useRealTimers()
  }
  expect(area()?.value).toBe('AB')
  expect(document.activeElement).toBe(area())
  expect(commit).not.toHaveBeenCalled()
  dialog()!.focus()
  expect(document.activeElement).toBe(dialog())
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => dialog()).toBeNull()
  expect(trigger.textContent).toBe('A')
  expect(commit).not.toHaveBeenCalled()
})

test.each(['disabled', 'readOnly'] as const)(
  'UIREV2: changing %s ends editing silently',
  async mode => {
    const commit = vi.fn()
    const view = await render(<Sample commit={commit} />)
    const trigger = view.container.querySelector('button')!
    await open(trigger)
    await userEvent.keyboard('{End}B')
    await view.rerender(
      <Sample
        commit={commit}
        disabled={mode === 'disabled'}
        readOnly={mode === 'readOnly'}
      />,
    )
    await expect.poll(() => dialog()).toBeNull()
    expect(trigger.textContent).toBe('AB')
    expect(commit).not.toHaveBeenCalled()
    expect(document.activeElement).not.toBe(document.body)
  },
)

test('UIREV3: equivalent line endings do not commit', async () => {
  const commit = vi.fn()
  function Note() {
    const [value, setValue] = useState('A\r\nB')
    return (
      <TextAreaPopover
        label="Note"
        value={value}
        onValueChange={setValue}
        onValueCommitted={commit}
      />
    )
  }
  const view = await render(<Note />)
  const trigger = view.container.querySelector('button')!
  await open(trigger)
  await userEvent.keyboard('{End}X{Backspace}')
  await userEvent.click(trigger)
  await expect.poll(() => dialog()).toBeNull()
  expect(commit).not.toHaveBeenCalled()
})

test('TAPV1: dimensions, input, newline and one commit on outside click', async () => {
  const commit = vi.fn()
  const view = await render(<Sample commit={commit} />)
  const [trigger, outside] = view.container.querySelectorAll('button')
  const height = trigger!.offsetHeight
  await open(trigger!)
  expect(dialog()!.offsetWidth).toBe(280)
  expect(dialog()!.offsetHeight).toBeLessThanOrEqual(210)
  expect(area()!.rows).toBe(4)
  await userEvent.keyboard('{End}{Enter}B')
  expect(area()!.value).toBe('A\nB')
  expect(trigger!.textContent).toContain('B')
  expect(trigger!.offsetHeight).toBe(height)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.click(outside!)
  await expect.poll(() => dialog()).toBeNull()
  expect(commit).toHaveBeenCalledExactlyOnceWith('A\nB')
  await open(trigger!)
  await userEvent.click(trigger!)
  await expect.poll(() => dialog()).toBeNull()
  expect(commit).toHaveBeenCalledTimes(1)
})
test('TAPV2: Escape rolls back and restores focus, read only and disabled', async () => {
  const commit = vi.fn()
  const view = await render(<Sample commit={commit} />)
  const trigger = view.container.querySelector('button')!
  await open(trigger)
  await userEvent.keyboard('B{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger)
  expect(trigger.textContent).toBe('A')
  expect(commit).not.toHaveBeenCalled()
  await view.rerender(<Sample commit={commit} readOnly />)
  await open(trigger)
  expect(area()!.readOnly).toBe(true)
  expect(trigger.querySelector('svg.lucide-maximize-2')).not.toBeNull()
  await userEvent.keyboard('B')
  expect(area()!.value).toBe('A')
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger)
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => area()?.readOnly).toBe(true)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => dialog()).toBeNull()
  await view.rerender(<Sample commit={commit} disabled />)
  expect(trigger.disabled).toBe(true)
})
test('external text replaces the rollback baseline while the panel stays open', async () => {
  const commit = vi.fn()
  const change = vi.fn()
  function Notes({ source }: { source: string }) {
    const [edit, setEdit] = useState({ source, text: source })
    return (
      <TextAreaPopover
        label="Notes"
        value={edit.source === source ? edit.text : source}
        onValueChange={text => {
          change(text)
          setEdit({ source, text: text.toUpperCase() })
        }}
        onValueCommitted={commit}
      />
    )
  }
  const view = await render(<Notes source="A" />)
  const trigger = view.container.querySelector('button')!
  await open(trigger)
  const input = area()!
  await userEvent.keyboard('{End}b')
  expect(input.value).toBe('AB')
  await view.rerender(<Notes source="C" />)
  expect(document.activeElement).toBe(input)
  expect(input.value).toBe('C')
  await userEvent.keyboard('{Escape}')
  await expect.poll(dialog).toBeNull()
  expect(change).toHaveBeenCalledTimes(1)
  await open(trigger)
  await userEvent.keyboard('{End}d')
  await view.rerender(<Notes source="E" />)
  await userEvent.keyboard('{End}fg{Escape}')
  await expect.poll(dialog).toBeNull()
  expect(change).toHaveBeenLastCalledWith('E')
  await open(trigger)
  await userEvent.keyboard('{End}h')
  await view.rerender(<Notes source="I" />)
  await userEvent.click(trigger)
  await expect.poll(dialog).toBeNull()
  expect(commit).not.toHaveBeenCalled()
})
const Surface = forwardRef<HTMLDivElement, UiRoleProps['PopoverSurface']>(
  (props, ref) => <div {...props} ref={ref} data-custom-surface="" />,
)
const Editor = forwardRef<HTMLTextAreaElement, TextAreaProps>((props, ref) => (
  <div data-custom-editor="">
    <TextArea {...props} ref={ref} />
  </div>
))
test('TAPV3: field and surface adapters independently and together', async () => {
  for (const components of [
    { TextArea: Editor },
    { PopoverSurface: Surface },
    { TextArea: Editor, PopoverSurface: Surface },
  ]) {
    const commit = vi.fn()
    const view = await render(
      <UiComponentsProvider components={components}>
        <Sample commit={commit} />
      </UiComponentsProvider>,
    )
    const trigger = view.container.querySelector('button')!
    await open(trigger)
    expect(dialog()!.hasAttribute('data-custom-surface')).toBe(
      'PopoverSurface' in components,
    )
    expect(!!area()!.closest('[data-custom-editor]')).toBe(
      'TextArea' in components,
    )
    await userEvent.keyboard('Z{Escape}')
    await expect.poll(() => dialog()).toBeNull()
    await expect.poll(() => document.activeElement).toBe(trigger)
    expect(trigger.textContent).toBe('A')
    expect(commit).not.toHaveBeenCalled()
    await view.unmount()
  }
})

test('UIKB24: adapted editor commits once and the stock editor reopens with the saved value', async () => {
  const commit = vi.fn()
  const tree = (adapted: boolean) => (
    <UiComponentsProvider
      components={
        adapted ? { TextArea: Editor, PopoverSurface: Surface } : undefined
      }
    >
      <Sample commit={commit} />
    </UiComponentsProvider>
  )
  const view = await render(tree(true))
  const [trigger, outside] = view.container.querySelectorAll('button')
  await open(trigger!)
  expect(
    area()!.closest('[data-custom-surface] [data-custom-editor]'),
  ).toBeTruthy()
  await userEvent.keyboard('{End}{Enter}B')
  expect(commit).not.toHaveBeenCalled()
  await userEvent.click(outside!)
  await expect.poll(() => dialog()).toBeNull()
  expect(outside).toHaveFocus()
  expect(commit).toHaveBeenCalledExactlyOnceWith('A\nB')
  await view.rerender(tree(false))
  await open(trigger!)
  expect(area()!.value).toBe('A\nB')
  expect(
    area()!.closest('[data-custom-surface], [data-custom-editor]'),
  ).toBeNull()
  await userEvent.keyboard('C{Escape}')
  await expect.poll(() => dialog()).toBeNull()
  expect(commit).toHaveBeenCalledTimes(1)
  expect(trigger).toHaveFocus()
})
