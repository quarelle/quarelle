import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Combobox, ListBox, Select } from '@quarelle/ui'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'
import { type UiRoleProps } from '@quarelle/core'
import { PopupEmptyState } from '../../../../../libs/ui/popup/src/results/PopupEmptyState'
import { LoadMoreError } from '../../../../../libs/grid/rendering/src/controls/LoadMoreError/LoadMoreError'

const options = [
  { value: 'MSK', label: 'Moscow' },
  { value: 'OMS', label: 'Omsk' },
]
const props = { label: 'City', value: null, options, lang: 'en' }
const list = () => document.querySelector<HTMLElement>('[role=listbox]')!
const rows = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role=option]'))
const searchSkeleton = () => document.querySelector('[data-search-skeleton]')
const popupArc = () =>
  document.querySelector<SVGSVGElement>(
    '[data-popup-surface] > [data-pending-arc][data-phase=pending]',
  )
const button = () => document.querySelector<HTMLButtonElement>('button')!

const longList = {
  ...props,
  options: Array.from({ length: 1000 }, (_, i) => ({
    label: String(i),
    value: String(i),
  })),
  virtualized: true,
  onValueChange: vi.fn(),
}

test.each(['ListBox', 'Select', 'Combobox', 'plain'] as const)(
  'VLH1: %s keeps a shared fractional pitch when text grows',
  async kind => {
    if (kind === 'Select') {
      await render(<Select {...longList} />)
      await userEvent.click(button())
    } else if (kind === 'Combobox') {
      await render(<Combobox {...longList} />)
      await userEvent.click(
        document.querySelector<HTMLInputElement>('[role=combobox]')!,
      )
    } else {
      await render(<ListBox {...longList} virtualized={kind !== 'plain'} />)
    }
    await expect.poll(() => rows().length).toBeGreaterThan(1)
    const node = list()
    const windowSize = node.clientHeight
    node.style.setProperty('--qrl-comp-popup-font-size', '28px')
    const rect = (i: number) => rows()[i]!.getBoundingClientRect()
    // The popup scales during entry. Compare both measurements in the same frame.
    await expect
      .poll(
        () => node.scrollHeight - Math.round(1000 * (rect(0).height + 2) - 2),
      )
      .toBe(0)
    expect(rect(0).height).toBeCloseTo(41.6, 1)
    expect(rect(1).top - rect(0).bottom).toBeCloseTo(2, 1)
    expect(node.clientHeight).toBe(windowSize)
  },
)

test('virtual ListBox keeps the same window when the data grows tenfold', async () => {
  const view = await render(
    <ListBox {...longList} options={longList.options.slice(0, 100)} />,
  )
  await expect.poll(() => rows().length).toBeGreaterThan(1)
  const height = list().clientHeight
  const extent = list().scrollHeight
  const mounted = rows().length
  expect(height).toBeGreaterThan(0)
  expect(mounted).toBeLessThan(100)
  await view.rerender(<ListBox {...longList} />)
  await expect.poll(() => list().scrollHeight).toBeGreaterThan(extent * 9)
  expect(list().clientHeight).toBe(height)
  await expect.poll(() => rows().length).toBe(mounted)
})

test('VLH2: resizing preserves the visible row and the end of a virtual list', async () => {
  await render(<ListBox {...longList} />)
  const node = list()
  node.focus()
  node.scrollTop = 500 * 34
  // Firefox rounds offsets to device pixels at fractional display scales.
  const rowOffset = () => {
    const row = node.querySelector('[aria-posinset="501"]')
    return row
      ? Math.abs(
          row.getBoundingClientRect().top - node.getBoundingClientRect().top,
        )
      : Infinity
  }
  const expectEnd = (height: number) =>
    expect
      .poll(() => Math.abs(node.scrollTop + node.clientHeight - height))
      .toBeLessThanOrEqual(1)
  await expect.poll(rowOffset).toBeLessThanOrEqual(1)
  node.style.setProperty('--qrl-comp-popup-font-size', '25px')
  await expect
    .poll(() => Math.abs(node.scrollTop - 500 * 40))
    .toBeLessThanOrEqual(1)
  await expect.poll(rowOffset).toBeLessThanOrEqual(1)
  await userEvent.keyboard('{End}')
  await expectEnd(39998)
  node.style.setProperty('--qrl-comp-popup-font-size', '30px')
  await expectEnd(45998)
  node.style.removeProperty('--qrl-comp-popup-font-size')
  await expectEnd(33998)
  await userEvent.keyboard('{Home}')
  await expect.poll(() => node.scrollTop).toBe(0)
})

test('VLH3: larger rows scale the load threshold and page placeholders', async () => {
  const onLoadMore = vi.fn()
  const data = { ...longList, onLoadMore }
  const view = await render(<ListBox {...data} />)
  const node = list()
  node.style.setProperty('--qrl-comp-popup-font-size', '30px')
  await expect.poll(() => node.scrollHeight).toBe(45998)
  node.scrollTop = node.scrollHeight - node.clientHeight - 92
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1)
  await view.rerender(<ListBox {...data} loadingState="loadingMore" />)
  expect(
    node.querySelector<HTMLElement>('[data-page-skeleton]')!.offsetHeight,
  ).toBe(136)
})

test('ASL1: initial load, error, retry, empty response and refresh', async () => {
  const onRetry = vi.fn()
  const onValueChange = vi.fn()
  const base = { ...props, options: [], onValueChange }
  const view = await render(<ListBox {...base} loadingState="loading" />)
  expect(document.querySelector('[role=progressbar]')).toBeNull()
  expect(document.querySelector('[role=status]')?.textContent).toContain(
    'Loading options',
  )
  await view.rerender(
    <ListBox {...base} loadingState="error" loadErrorMessage="Offline" />,
  )
  expect(document.body.textContent).toContain('Offline')
  expect(button()).toBeNull()
  await view.rerender(
    <ListBox {...base} loadingState="error" onRetry={onRetry} />,
  )
  await userEvent.click(button())
  expect(onRetry).toHaveBeenCalledOnce()
  await view.rerender(<ListBox {...base} loadingState="idle" />)
  expect(document.body.textContent).toContain('No options')
  await view.rerender(
    <ListBox {...props} onValueChange={onValueChange} loadingState="loading" />,
  )
  expect(list().getAttribute('aria-busy')).toBe('true')
  await userEvent.click(rows()[0]!)
  expect(onValueChange).toHaveBeenCalledWith('MSK')
})

test.each(['Select', 'Combobox'] as const)(
  'ASL2: %s keeps selected labels and locks outdated results until the matching response',
  async kind => {
    const onQueryChange = vi.fn()
    const onValueChange = vi.fn()
    const field = (resultsQuery: string) => {
      const data = {
        ...props,
        value: 'KZN',
        selectedOptions: [{ value: 'KZN', label: 'Kazan' }],
        resultsQuery,
        onQueryChange,
        onValueChange,
      }
      return kind === 'Select' ? (
        <Select {...data} searchable />
      ) : (
        <Combobox {...data} />
      )
    }
    const view = await render(field(''))
    const select = kind === 'Select'
    const trigger = select
      ? button()
      : document.querySelector<HTMLInputElement>('[role=combobox]')!
    expect(select ? trigger.textContent : trigger.value).toContain('Kazan')
    await userEvent.click(trigger)
    await expect.poll(() => rows().length).toBe(2)
    const input = document.querySelector<HTMLInputElement>(
      'input:not([type=hidden])',
    )!
    const height = list().closest<HTMLElement>(
      '[data-popup-surface]',
    )!.offsetHeight
    await userEvent.fill(input, 'MSK')
    expect(
      list().closest<HTMLElement>('[data-popup-surface]')!.offsetHeight,
    ).toBe(height)
    expect(popupArc()).toBeNull()
    await expect.poll(searchSkeleton).not.toBeNull()
    expect(getComputedStyle(rows()[0]!).visibility).toBe('hidden')
    expect(getComputedStyle(list()).overflowY).toBe('hidden')
    expect(
      list().closest<HTMLElement>('[data-popup-surface]')!.offsetHeight,
    ).toBe(height)
    expect(onQueryChange).toHaveBeenLastCalledWith('MSK')
    expect(rows()).toHaveLength(2)
    expect(rows()[0]!.ariaDisabled).toBe('true')
    rows()[0]!.click()
    if (select) list().focus()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
    await view.rerender(field('MSK'))
    expect(searchSkeleton()).toBeNull()
    expect(popupArc()).toBeNull()
    expect(rows()[0]!.textContent).toContain('Moscow')
    await userEvent.click(rows()[0]!)
    expect(onValueChange).toHaveBeenCalledWith('MSK')
    expect(onQueryChange).toHaveBeenLastCalledWith('')
  },
)

test('ASL3: append without moving the virtual window, lock duplicate requests and retry the page', async () => {
  const page = Array.from({ length: 80 }, (_, i) => ({
    value: String(i),
    label: String(i),
  }))
  const onLoadMore = vi.fn()
  const onRetry = vi.fn()
  const base = {
    ...props,
    options: page,
    virtualized: true,
    onValueChange: vi.fn(),
    onLoadMore,
    onRetry,
  }
  const view = await render(<ListBox {...base} />)
  list().scrollTop = 560
  await expect
    .poll(() => rows().some(row => row.dataset.value === '18'))
    .toBe(true)
  expect(list().scrollTop).toBe(560)
  expect(button()).toBeNull()
  expect(onLoadMore).not.toHaveBeenCalled()
  list().scrollTop = list().scrollHeight
  const top = list().scrollTop
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1)
  list().dispatchEvent(new Event('scroll'))
  expect(onLoadMore).toHaveBeenCalledOnce()
  await view.rerender(<ListBox {...base} loadingState="loadingMore" />)
  const tail = list().querySelector<HTMLElement>('[data-page-skeleton]')!
  expect(tail.children).toHaveLength(3)
  expect(tail.offsetHeight).toBe(100)
  expect(tail.ariaHidden).toBe('true')
  expect(list().scrollTop).toBe(top)
  list().dispatchEvent(new Event('scroll'))
  expect(onLoadMore).toHaveBeenCalledOnce()
  await view.rerender(
    <ListBox
      {...base}
      loadingState="loadMoreError"
      loadErrorMessage="Offline"
      onRetry={undefined}
    />,
  )
  const alert = document.querySelector('[role=alert]')!
  expect(alert.querySelector('[data-stub-title]')?.textContent).toBe(
    'Could not load more options',
  )
  expect(alert.querySelector('[data-stub-description]')?.textContent).toBe(
    'Offline',
  )
  expect(button()).toBeNull()
  expect(list().querySelector('[data-page-skeleton]')).toBeNull()
  await view.rerender(<ListBox {...base} loadingState="loadMoreError" />)
  expect(button().textContent).toContain('Retry')
  await userEvent.click(button())
  expect(onRetry).toHaveBeenCalledOnce()
  expect(document.activeElement).toBe(list())
  await view.rerender(
    <ListBox
      {...base}
      options={[...page, ...options]}
      onLoadMore={undefined}
    />,
  )
  await new Promise(requestAnimationFrame)
  expect(list().scrollTop).toBe(top)
  expect(button()).toBeNull()
})

test.each(['ListBox', 'Select', 'Combobox'] as const)(
  'UIKB7: %s keeps options and restores focus on retry without table semantics',
  async kind => {
    const onRetry = vi.fn()
    const data = {
      ...props,
      loadingState: 'loadMoreError' as const,
      loadErrorMessage: 'Offline',
      onValueChange: vi.fn(),
      onRetry,
    }
    if (kind === 'Select') {
      await render(<Select {...data} />)
      await userEvent.click(button())
    } else if (kind === 'Combobox') {
      await render(<Combobox {...data} />)
      await userEvent.click(
        document.querySelector<HTMLInputElement>('[role=combobox]')!,
      )
    } else await render(<ListBox {...data} />)
    const error = () =>
      document.querySelector<HTMLElement>(
        '[role=alert] [data-stub][data-size=compact]',
      )
    await expect.poll(() => error()?.textContent).toContain('Offline')
    expect(
      error()!.closest('[role=row],[role=gridcell],[role=cell]'),
    ).toBeNull()
    expect(rows()).toHaveLength(options.length)
    const retry = error()!.querySelector('button')!
    retry.focus()
    await userEvent.keyboard('{Enter}')
    expect(onRetry).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(
      kind === 'Combobox' ? document.querySelector('[role=combobox]') : list(),
    )
    expect(data.onValueChange).not.toHaveBeenCalled()
  },
)

test('UIKB30: list and grid share retry while empty search changes independently', async () => {
  const retryList = vi.fn()
  const retryGrid = vi.fn()
  const keyDown = vi.fn()
  const Retry = ({
    onRetry,
    onRetryKeyDown,
    retryProps,
    retryLabel,
  }: UiRoleProps['LoadMoreErrorContent']) => (
    <button
      {...retryProps}
      data-retry=""
      onClick={onRetry}
      onKeyDown={onRetryKeyDown}
    >
      {retryLabel}
    </button>
  )
  const Empty = ({ title, size }: UiRoleProps['EmptyState']) => (
    <span data-empty={size}>{title}</span>
  )
  const tree = (custom: boolean) => (
    <UiComponentsProvider
      components={{
        LoadMoreErrorContent: Retry,
        EmptyState: custom ? Empty : undefined,
      }}
    >
      <PopupEmptyState title="No countries" />
      <ListBox
        {...props}
        onValueChange={vi.fn()}
        loadingState="loadMoreError"
        onRetry={retryList}
      />
      <div role="grid" aria-label="Archive">
        <LoadMoreError
          title="Offline"
          retryLabel="Retry page"
          navigable
          onRetry={retryGrid}
          onRetryKeyDown={keyDown}
          retryProps={{ 'data-page': '2' }}
        />
      </div>
    </UiComponentsProvider>
  )
  const view = await render(tree(true))
  const empty = view.container.querySelector('[data-popup-empty]')!
  expect(empty.getAttribute('role')).toBe('status')
  expect(empty.querySelector('[data-empty=compact]')?.textContent).toBe(
    'No countries',
  )
  const page = view.container.querySelector<HTMLButtonElement>(
    '[role=gridcell] [data-page="2"]',
  )!
  const retry = view.container.querySelector<HTMLButtonElement>(
    '[role=alert] [data-retry]',
  )!
  page.focus()
  await view.rerender(tree(false))
  expect(empty.querySelector('[data-empty]')).toBeNull()
  expect(empty.textContent).toContain('No countries')
  expect(page).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(keyDown).toHaveBeenCalledOnce()
  expect(retryGrid).toHaveBeenCalledOnce()
  expect(retryList).not.toHaveBeenCalled()
  await userEvent.click(retry)
  expect(retryList).toHaveBeenCalledOnce()
  expect(list()).toHaveFocus()
})

test('UIKB8: a retry adapter only replaces an actionable error', async () => {
  const onRetry = vi.fn()
  const example = (retry?: () => void) => (
    <UiComponentsProvider
      components={{
        LoadMoreErrorContent: ({
          onRetry,
          retryLabel,
        }: UiRoleProps['LoadMoreErrorContent']) => (
          <button data-custom-retry="" onClick={onRetry}>
            {retryLabel}
          </button>
        ),
      }}
    >
      <ListBox
        {...props}
        onValueChange={vi.fn()}
        loadingState="loadMoreError"
        loadErrorMessage="Offline"
        onRetry={retry}
      />
    </UiComponentsProvider>
  )
  const view = await render(example())
  expect(document.querySelector('[role=alert]')?.textContent).toContain(
    'Offline',
  )
  expect(button()).toBeNull()
  await view.rerender(example(onRetry))
  await userEvent.click(
    document.querySelector<HTMLButtonElement>('[data-custom-retry]')!,
  )
  expect(onRetry).toHaveBeenCalledOnce()
  expect(document.activeElement).toBe(list())
})

test('ASL4: ListBox busy allows navigation and selection', async () => {
  const onValueChange = vi.fn()
  await render(<ListBox {...props} busy onValueChange={onValueChange} />)
  list().focus()
  const first = list().getAttribute('aria-activedescendant')
  await userEvent.keyboard('{ArrowDown}')
  expect(list().getAttribute('aria-activedescendant')).not.toBe(first)
  expect(list().getAttribute('aria-busy')).toBe('true')
  await userEvent.keyboard('{Enter}')
  expect(onValueChange).toHaveBeenCalledOnce()
})

test('saving keeps Select searchable and blocks choosing the filtered result', async () => {
  const onValueChange = vi.fn()
  await render(
    <Select {...props} pending searchable onValueChange={onValueChange} />,
  )
  await userEvent.click(button())
  await expect.poll(() => rows().length).toBe(2)
  await userEvent.fill(
    document.querySelector<HTMLInputElement>('input[type=search]')!,
    'Oms',
  )
  expect(rows()).toHaveLength(1)
  await userEvent.keyboard('{ArrowDown}{Enter}')
  rows()[0]!.click()
  expect(onValueChange).not.toHaveBeenCalled()
})

test('pending Combobox protects the selected value on blur and locks tag removal', async () => {
  const onValueChange = vi.fn()
  const view = await render(
    <Combobox {...props} pending value="MSK" onValueChange={onValueChange} />,
  )
  const field = document.querySelector<HTMLInputElement>('[role=combobox]')!
  await userEvent.click(field)
  await userEvent.fill(field, '')
  await userEvent.tab()
  expect(onValueChange).not.toHaveBeenCalled()
  await view.rerender(
    <Combobox
      {...props}
      multiple
      pending
      value={['MSK']}
      onValueChange={onValueChange}
    />,
  )
  await userEvent.click(field)
  await userEvent.keyboard('{Backspace}{Backspace}{Delete}')
  const remove = document.querySelector<HTMLButtonElement>('[data-tag] button')!
  expect(document.activeElement).toBe(remove)
  remove.click()
  expect(onValueChange).not.toHaveBeenCalled()
})

test('retry in a searchless Select restores keyboard navigation on arrival', async () => {
  const data = { ...props, onValueChange: vi.fn(), onRetry: vi.fn() }
  const view = await render(
    <Select {...data} options={[]} loadingState="error" />,
  )
  await userEvent.click(button())
  await expect
    .poll(() => document.activeElement?.textContent)
    .toContain('Retry')
  await userEvent.keyboard('{Enter}')
  expect(data.onRetry).toHaveBeenCalledOnce()
  await view.rerender(<Select {...data} options={[]} loadingState="loading" />)
  await view.rerender(<Select {...data} loadingState="idle" />)
  await expect.poll(() => document.activeElement === list()).toBe(true)
  await userEvent.keyboard('{ArrowDown}{Enter}')
  expect(data.onValueChange).toHaveBeenCalledWith('OMS')
})

test.each(['Select', 'Combobox'] as const)(
  'ASL5: %s keeps its filtered rows during exit and reopens with current options',
  async kind => {
    const field = { ...props, onValueChange: vi.fn(), virtualized: true }
    await render(
      kind === 'Select' ? (
        <Select {...field} searchable />
      ) : (
        <Combobox {...field} />
      ),
    )
    const trigger =
      kind === 'Select'
        ? button()
        : document.querySelector<HTMLInputElement>('[role=combobox]')!
    await userEvent.click(trigger)
    await expect.poll(() => rows().length).toBe(2)
    const input = document.querySelector<HTMLInputElement>(
      'input:not([type=hidden])',
    )!
    await userEvent.fill(input, 'Oms')
    await expect.poll(() => rows().length).toBe(1)
    const popup = list().closest<HTMLElement>('[data-open]')!
    await Promise.allSettled(
      popup.getAnimations().map(animation => animation.finished),
    )
    popup.style.transition = 'opacity 1s linear'
    await new Promise(requestAnimationFrame)
    const height = popup.offsetHeight
    await userEvent.keyboard('{Escape}')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(popup.isConnected).toBe(true)
    expect(popup.offsetHeight).toBe(height)
    expect(rows().map(row => row.textContent)).toEqual(['Omsk'])
    await userEvent.click(trigger)
    await expect.poll(() => rows().length).toBe(2)
  },
)

test('ASL6: pointer scrolling updates the first virtual window after each portal mount', async () => {
  const options = Array.from({ length: 10000 }, (_, i) => ({
    label: String(i),
    value: String(i),
  }))
  await render(
    <Combobox
      {...props}
      options={options}
      virtualized
      onValueChange={vi.fn()}
    />,
  )
  const field = document.querySelector<HTMLInputElement>('[role=combobox]')!
  for (const pos of [5001, 9999]) {
    await userEvent.click(field)
    await expect.poll(() => rows().length).toBeGreaterThan(0)
    const node = list()
    expect(getComputedStyle(node).borderRadius).toBe('0px')
    node.scrollTop = pos * 34
    await expect
      .poll(() =>
        rows().some(
          row =>
            row.textContent === String(pos) &&
            // offsetTop is integral. Firefox can return a fractional scrollTop.
            row.offsetTop >= Math.round(node.scrollTop) &&
            row.offsetTop < node.scrollTop + node.clientHeight,
        ),
      )
      .toBe(true)
    expect(rows().length).toBeLessThan(40)
    await userEvent.keyboard('{Escape}')
    await expect.poll(list).toBeNull()
  }
})

test.each(['Select', 'Combobox'] as const)(
  'ASL7: %s loading rows fill the same viewport as a full page',
  async kind => {
    const field = { ...props, onValueChange: vi.fn() }
    const control = (loading: boolean) => {
      const data = {
        ...field,
        options: loading
          ? []
          : Array.from({ length: 20 }, (_, i) => ({
              label: String(i),
              value: String(i),
            })),
        loadingState: loading ? ('loading' as const) : ('idle' as const),
      }
      return kind === 'Select' ? <Select {...data} /> : <Combobox {...data} />
    }
    const view = await render(control(true))
    await userEvent.click(
      kind === 'Select'
        ? button()
        : document.querySelector<HTMLInputElement>('[role=combobox]')!,
    )
    const skeleton = () =>
      document.querySelector<HTMLElement>('[role=status] [data-skeleton]')
    await expect.poll(skeleton).not.toBeNull()
    const bar = skeleton()!
    const status = bar.closest<HTMLElement>('[role=status]')!
    const height = status.offsetHeight
    const skeletonStep =
      (bar.parentElement!.nextElementSibling as HTMLElement).offsetTop -
      bar.parentElement!.offsetTop
    const inset =
      bar.getBoundingClientRect().left - status.getBoundingClientRect().left
    const rowHeight = bar.parentElement!.offsetHeight
    await view.rerender(control(false))
    await expect.poll(() => list()?.clientHeight).toBe(height)
    expect(rows()[0]!.offsetHeight).toBe(rowHeight)
    expect(skeletonStep).toBe(34)
    expect(rows()[1]!.offsetTop - rows()[0]!.offsetTop).toBe(34)
    expect(
      rows()[0]!.firstElementChild!.getBoundingClientRect().left -
        list().getBoundingClientRect().left,
    ).toBeCloseTo(inset, 0)
  },
)

test.each([false, true])(
  'ASL8: list spacing excludes the outer edges (virtualized=%s)',
  async virtualized => {
    const options = Array.from({ length: 20 }, (_, i) => ({
      label: String(i),
      value: String(i),
    }))
    await render(
      <ListBox
        {...props}
        options={options}
        virtualized={virtualized}
        onValueChange={vi.fn()}
      />,
    )
    const node = list()
    await expect.poll(() => rows().length).toBeGreaterThan(1)
    expect(rows()[0]!.offsetTop).toBe(0)
    expect(rows()[1]!.offsetTop - rows()[0]!.offsetHeight).toBe(2)
    expect(node.scrollHeight).toBe(20 * 32 + 19 * 2)
    expect(node.clientHeight).toBe(8 * 32 + 7 * 2)
    node.focus()
    await userEvent.keyboard('{End}')
    await expect
      .poll(() => node.scrollTop + node.clientHeight)
      .toBe(node.scrollHeight)
    expect(rows().at(-1)?.textContent).toBe('19')
    await userEvent.keyboard('{Home}')
    await expect.poll(() => node.scrollTop).toBe(0)
  },
)

test('ASL9: refresh keeps the scrolled list interactive and announces progress without shifting content', async () => {
  const data = {
    ...props,
    options: Array.from({ length: 24 }, (_, i) => ({
      label: String(i),
      value: String(i),
    })),
    onValueChange: vi.fn(),
    onLoadMore: vi.fn(),
  }
  const view = await render(<ListBox {...data} loadingState="idle" />)
  const node = list()
  node.scrollTop = 100
  const layout = () => [
    node.scrollTop,
    node.clientHeight,
    rows()[4]!.getBoundingClientRect().top,
    node.parentElement!.getBoundingClientRect().bottom,
  ]
  const initial = layout()
  await view.rerender(<ListBox {...data} loadingState="loading" />)
  const arc = () =>
    node.parentElement!.querySelector(
      ':scope > [data-pending-arc][data-phase=pending]',
    )
  expect(arc()).toBeNull()
  expect(searchSkeleton()).toBeNull()
  expect(
    document.querySelector<HTMLElement>('[role=status]')!.textContent,
  ).toBe('Updating options…')
  expect(layout()).toEqual(initial)
  await userEvent.click(rows()[4]!)
  expect(data.onValueChange).toHaveBeenCalledWith('4')
  await view.rerender(<ListBox {...data} loadingState="loadingMore" />)
  expect(arc()).toBeNull()
})

test.each(['Select', 'Combobox'] as const)(
  '%s shows only the saving spinner during refresh',
  async kind => {
    const field = (pending: boolean, loading: boolean) => {
      const data = {
        ...props,
        pending,
        loadingState: loading ? ('loading' as const) : ('idle' as const),
        onValueChange: vi.fn(),
      }
      return kind === 'Select' ? <Select {...data} /> : <Combobox {...data} />
    }
    const view = await render(field(true, true))
    await userEvent.click(
      kind === 'Select'
        ? button()
        : document.querySelector<HTMLInputElement>('[role=combobox]')!,
    )
    await expect.poll(() => rows().length).toBe(2)
    const count = () =>
      document.querySelectorAll('[data-pending-spinner][data-phase=pending]')
        .length
    expect(count()).toBe(1)
    await view.rerender(field(true, false))
    expect(popupArc()).toBeNull()
    expect(count()).toBe(1)
    await view.rerender(field(false, true))
    expect(popupArc()).toBeNull()
    expect(count()).toBe(0)
  },
)

test('ASL10: delay search placeholders once per uninterrupted request sequence', async () => {
  const field = (query: string, resultsQuery = '') => (
    <ListBox
      {...props}
      query={query}
      resultsQuery={resultsQuery}
      onValueChange={vi.fn()}
    />
  )
  const view = await render(field(''))
  const height = list().offsetHeight
  await view.rerender(field('M'))
  expect(rows()[0]!.ariaDisabled).toBe('true')
  expect(searchSkeleton()).toBeNull()
  await view.rerender(field('M', 'M'))
  await new Promise(resolve => setTimeout(resolve, 250))
  expect(searchSkeleton()).toBeNull()
  await view.rerender(field('MS', 'M'))
  await expect.poll(searchSkeleton).not.toBeNull()
  await view.rerender(field('MSK', 'M'))
  expect(searchSkeleton()).not.toBeNull()
  expect(list().offsetHeight).toBe(height)
  await view.rerender(field('MSK', 'MSK'))
  expect(searchSkeleton()).toBeNull()
  expect(getComputedStyle(rows()[0]!).visibility).toBe('visible')
})

test.each(['Select', 'Combobox'] as const)(
  '%s loads on keyboard navigation only while open',
  async kind => {
    const onLoadMore = vi.fn()
    const data = {
      ...props,
      options: Array.from({ length: 16 }, (_, i) => ({
        label: String(i),
        value: String(i),
      })),
      onValueChange: vi.fn(),
      onLoadMore,
    }
    await render(
      kind === 'Select' ? <Select {...data} /> : <Combobox {...data} />,
    )
    expect(onLoadMore).not.toHaveBeenCalled()
    await userEvent.click(
      kind === 'Select'
        ? button()
        : document.querySelector<HTMLElement>('[role=combobox]')!,
    )
    await expect.poll(() => rows().length).toBe(16)
    expect(onLoadMore).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowDown}'.repeat(15))
    await expect.poll(() => onLoadMore.mock.calls.length).toBe(1)
    await userEvent.keyboard('{Escape}')
    expect(onLoadMore).toHaveBeenCalledOnce()
  },
)

test('fill a short page once, skip stale results and stop when no rows arrive', async () => {
  const onLoadMore = vi.fn()
  const data = { ...props, onValueChange: vi.fn(), onLoadMore, query: 'M' }
  const view = await render(<ListBox {...data} resultsQuery="" />)
  expect(onLoadMore).not.toHaveBeenCalled()
  await view.rerender(<ListBox {...data} resultsQuery="M" />)
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1)
  await view.rerender(
    <ListBox {...data} resultsQuery="M" loadingState="loadingMore" />,
  )
  await view.rerender(<ListBox {...data} resultsQuery="M" />)
  list().dispatchEvent(new Event('scroll'))
  expect(onLoadMore).toHaveBeenCalledOnce()
})
