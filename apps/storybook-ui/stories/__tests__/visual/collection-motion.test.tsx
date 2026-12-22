import { afterEach, expect, test, vi } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ListBox, Select, Combobox } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const reduce = (
  commands as unknown as { reducedMotion: (value: boolean) => Promise<void> }
).reducedMotion
afterEach(() => reduce(false))
const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]
const base = {
  label: 'Location',
  value: null,
  lang: 'en',
  onValueChange: vi.fn(),
}
const stub = () => document.querySelector<HTMLElement>('[data-stub]')
const rows = () => document.querySelector('[role=option]')!.parentElement!
const fade = (node: Element) =>
  node
    .getAnimations()
    .find(a =>
      (a.effect as KeyframeEffect).getKeyframes().some(k => 'opacity' in k),
    )
const skeleton = () =>
  document.querySelector<HTMLElement>('[role=status] [data-skeleton]')

test.each(['ListBox', 'Select', 'Combobox'] as const)(
  'ASL12: %s keeps the message until skeletons and reveals a single result area',
  async kind => {
    const retry = vi.fn()
    function field(state: 'error' | 'loading' | 'idle', loaded = false) {
      const props = {
        ...base,
        options: loaded ? options : [],
        loadingState: state,
        loadErrorMessage: state === 'error' ? 'Offline' : undefined,
        onRetry: state === 'error' ? retry : undefined,
      }
      if (kind === 'Select') return <Select {...props} searchable />
      if (kind === 'Combobox') return <Combobox {...props} />
      return <ListBox {...props} />
    }
    const view = await render(field('error'))
    if (kind !== 'ListBox')
      await userEvent.click(
        view.container.querySelector<HTMLElement>(
          kind === 'Select' ? 'button' : '[role=combobox]',
        )!,
      )
    await expect.poll(stub).not.toBeNull()
    const height = stub()!.offsetHeight
    await userEvent.click(stub()!.querySelector('button')!)
    expect(retry).toHaveBeenCalledTimes(1)
    await view.rerender(field('loading'))
    expect(stub()!.offsetHeight).toBe(height)
    expect(stub()!.inert).toBe(true)
    expect(stub()!.textContent).toContain('Offline')
    expect(document.querySelector('[role=alert]')).toBeNull()
    expect(document.querySelector('[role=status]')?.textContent).toContain(
      'Loading',
    )
    expect(skeleton()).toBeNull()
    await expect.poll(skeleton).not.toBeNull()
    expect(stub()).toBeNull()
    await view.rerender(field('idle'))
    expect(skeleton()).toBeNull()
    expect(fade(stub()!)).toBeDefined()
    expect(stub()!.inert).toBe(false)
    await view.rerender(field('loading'))
    expect(stub()!.inert).toBe(true)
    await expect.poll(skeleton).not.toBeNull()
    await view.rerender(field('idle', true))
    expect(fade(rows())).toBeDefined()
    expect(fade(rows().firstElementChild!)).toBeUndefined()
    expect(document.querySelectorAll('[role=option]')).toHaveLength(2)
  },
)

test('A slow failure exposes retry immediately at full opacity on focus', async () => {
  const retry = vi.fn()
  const view = await render(
    <ListBox {...base} options={[]} loadingState="loading" />,
  )
  await expect
    .poll(() => skeleton() && getComputedStyle(skeleton()!).visibility)
    .toBe('visible')
  await view.rerender(
    <ListBox {...base} options={[]} loadingState="error" onRetry={retry} />,
  )
  const motion = fade(stub()!)!
  motion.pause()
  motion.currentTime = 20
  const button = stub()!.querySelector('button')!
  button.focus()
  expect(getComputedStyle(stub()!).opacity).toBe('1')
  await userEvent.keyboard('{Enter}')
  expect(retry).toHaveBeenCalledOnce()
})

test('Fast retry returns an interactive error without replaying the entrance', async () => {
  const retry = vi.fn()
  const error = (
    <ListBox {...base} options={[]} loadingState="error" onRetry={retry} />
  )
  const view = await render(error)
  await view.rerender(<ListBox {...base} options={[]} loadingState="loading" />)
  await view.rerender(error)
  expect(stub()!.inert).toBe(false)
  expect(fade(stub()!)).toBeUndefined()
  await userEvent.click(stub()!.querySelector('button')!)
  expect(retry).toHaveBeenCalledOnce()
})

test('Search changes only animate after a visible skeleton, never on refresh, append or reduced motion', async () => {
  const list = (
    query: string,
    resultsQuery: string,
    loadingState: 'idle' | 'loading' | 'loadingMore' | 'loadMoreError' = 'idle',
  ) => (
    <ListBox
      {...base}
      query={query}
      resultsQuery={resultsQuery}
      loadingState={loadingState}
      options={options}
    />
  )
  const view = await render(list('', ''))
  await view.rerender(list('a', ''))
  await view.rerender(list('a', 'a'))
  expect(fade(rows())).toBeUndefined()
  await view.rerender(list('b', 'a'))
  await expect
    .poll(() => document.querySelector('[data-search-skeleton]'))
    .not.toBeNull()
  await view.rerender(list('b', 'b'))
  expect(fade(rows())).toBeDefined()
  fade(rows())!.finish()
  for (const state of [
    'loading',
    'idle',
    'loadingMore',
    'loadMoreError',
  ] as const) {
    await view.rerender(list('b', 'b', state))
    expect(fade(rows())).toBeUndefined()
  }
  await reduce(true)
  await view.rerender(list('c', 'b'))
  await expect
    .poll(() => document.querySelector('[data-search-skeleton]'))
    .not.toBeNull()
  await view.rerender(list('c', 'c'))
  expect(fade(rows())).toBeUndefined()
})
