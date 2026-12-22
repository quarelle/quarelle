import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import { useState } from 'react'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { expect, test, vi } from 'vitest'

import '../../../../../libs/ui/theme/src/theme.css'
import {
  ListBox,
  ListBoxSkeleton,
  EmptyState,
  LoadErrorState,
} from '@quarelle/ui'

const options = Array.from({ length: 500 }, (_, i) => ({
  value: i,
  label: 'Warehouse ' + (i + 1),
}))
function List() {
  const [selected, setSelected] = useState<number[]>([])
  return (
    <ListBox
      id="warehouses"
      label="Warehouses"
      options={options}
      getOptionContent={({ option }) => ({
        end: option.value === 0 ? 12 : undefined,
      })}
      busy
      query="500"
      multiple
      virtualized
      value={selected}
      onValueChange={setSelected}
    />
  )
}

test('SMB1: совпадение наследует цвет текста и поддерживает настройку фона', async () => {
  const screen = await render(
    <div>
      <ListBox
        id="search"
        label="Search"
        options={options.slice(0, 1)}
        query="house"
        multiple
        value={[]}
        onValueChange={() => {}}
      />
    </div>,
  )
  const group = screen.getByRole('listbox', { name: 'Search' }).element()
  const mark = group.querySelector('mark')!
  const style = getComputedStyle(mark)
  expect(mark.textContent).toBe('house')
  expect(style.color).toBe(getComputedStyle(mark.parentElement!).color)
  expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  const width = mark.getBoundingClientRect().width
  mark.parentElement!.style.setProperty(
    '--qrl-comp-search-match-bg',
    'rgb(255, 220, 100)',
  )
  expect(style.backgroundColor).toBe('rgb(255, 220, 100)')
  expect(mark.getBoundingClientRect().width).toBe(width)
  if (contrastChecks) {
    group
      .closest('[data-qrl-ui]')!
      .parentElement!.setAttribute('data-qrl-contrast', 'more')
    expect(style.textDecorationLine).toBe('underline')
  }
  await screen.unmount()
})

test('CKL1: автономный список сохраняет выбор при прокрутке, подсветке и обновлении', async () => {
  const screen = await render(<List />)
  const group = screen.getByRole('listbox', { name: 'Warehouses' }).element()
  const scroller = group as HTMLElement
  expect(scroller.hasAttribute('data-testid')).toBe(false)
  expect(scroller.getAttribute('aria-busy')).toBe('true')
  expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
  expect(group.querySelectorAll('[role=option]').length).toBeLessThan(50)
  expect(group.querySelector('[role=checkbox]')).toBeNull()
  const active = () =>
    document.getElementById(group.getAttribute('aria-activedescendant')!)!
  expect(active().querySelector('[data-listbox-end]')?.textContent).toBe('12')
  await userEvent.click(screen.getByText('Warehouse 1', { exact: true }))
  expect(active().getAttribute('aria-selected')).toBe('true')
  scroller.focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(active().dataset.value).toBe('1')
  await userEvent.keyboard('{End}')
  await expect.poll(() => active()?.dataset.value).toBe('499')
  expect(active().querySelector('mark')?.textContent).toBe('500')
  await userEvent.keyboard(' ')
  expect(active().getAttribute('aria-selected')).toBe('true')
  await userEvent.keyboard('{Home}')
  await expect.poll(() => active()?.dataset.value).toBe('0')
  expect(active().getAttribute('aria-selected')).toBe('true')
  expect(document.activeElement).toBe(group)
  await screen.unmount()
})

test('CKL3: при первой загрузке скелетоны совпадают с подписями списка', async () => {
  const labels = {
    loading: 'Loading',
    empty: 'Empty',
    error: 'Error',
    retry: 'Retry',
  }
  const { container } = await render(
    <div style={{ width: 240 }}>
      <ListBoxSkeleton label={labels.loading} />
      <ListBox
        id="loaded"
        label="Loaded"
        options={options.slice(0, 4)}
        multiple
        value={[]}
        onValueChange={() => {}}
      />
    </div>,
  )
  const status = container.querySelector('[role="status"]')!
  const group = container.querySelector('[role="listbox"]')!
  expect(status.closest('[aria-busy="true"]')).toBeNull()
  expect(
    status.querySelector('button, input, [tabindex], [role="checkbox"]'),
  ).toBeNull()
  const parts = status.querySelectorAll('[data-skeleton]')
  expect(parts).toHaveLength(4)
  const rect = (el: Element) => el.getBoundingClientRect()
  expect(rect(status).height).toBe(rect(group).height)
  const rows = group.querySelectorAll('[role=option]')
  expect(rows).toHaveLength(4)
  const widths = new Set<number>()
  parts.forEach((part, i) => {
    const row = rows[i]!
    expect(rect(part.parentElement!).height).toBe(rect(row).height)
    expect(rect(part).left - rect(status).left).toBeCloseTo(
      rect(row.querySelector('[data-option-label]')!).left - rect(group).left,
      0,
    )
    widths.add(rect(part).width)
  })
  expect(widths.size).toBeGreaterThan(1)
})
test('CKL4: компактный Stub сохраняет заголовок и возвращает иллюстрацию при увеличении высоты', async () => {
  const labels = {
    loading: 'Loading',
    empty: 'No warehouses found',
    error: 'Error',
    retry: 'Retry',
  }
  const { container } = await render(
    <div style={{ width: 240, height: 180 }}>
      <EmptyState size="compact" title={labels.empty} />
    </div>,
  )
  const stub = container.querySelector<HTMLElement>('[data-stub]')!
  expect(stub.dataset.size).toBe('compact')
  const media = stub.querySelector('svg')!
  expect(media.closest('[aria-hidden="true"]')).not.toBeNull()
  expect(stub.querySelectorAll('p')).toHaveLength(1)
  expect(stub.querySelector('p')!.textContent).toBe(labels.empty)
  const frame = stub.parentElement!
  const size = () => media.getBoundingClientRect().height
  expect(size()).toBe(80)
  frame.style.height = '72px'
  await expect.poll(size).toBe(0)
  const title = stub.querySelector('p')!.getBoundingClientRect()
  expect(title.height).toBeGreaterThan(0)
  expect(title.top).toBeGreaterThanOrEqual(frame.getBoundingClientRect().top)
  expect(title.bottom).toBeLessThanOrEqual(frame.getBoundingClientRect().bottom)
  frame.style.height = '180px'
  await expect.poll(size).toBe(80)
})

test('CKL5: компактная ошибка сохраняет причину и повтор без отдельного значка', async () => {
  const retry = vi.fn()
  const view = await render(
    <div style={{ width: 260, height: 320 }}>
      <LoadErrorState
        size="compact"
        title="Load failed"
        retryLabel="Retry"
        description="Timeout"
        onRetry={retry}
        retryTestId="try-again"
      />
    </div>,
  )
  const alert = view.getByRole('alert').element()
  expect(alert.getAttribute('data-size')).toBe('compact')
  const [title, description] = alert.querySelectorAll('p')
  expect(parseFloat(getComputedStyle(description!).fontSize)).toBeLessThan(
    parseFloat(getComputedStyle(title!).fontSize),
  )
  expect(getComputedStyle(description!).fontWeight).toBe('400')
  expect(alert.querySelectorAll('svg')).toHaveLength(2)
  const media = alert.firstElementChild as HTMLElement
  expect(media.innerHTML).toContain('qrl-load-error-')
  expect(
    getComputedStyle(media.querySelector('path[stroke-width]')!).fill,
  ).toBe('none')
  expect(media.hidden).toBe(false)
  alert.parentElement!.style.height = '112px'
  await expect.poll(() => media.hidden).toBe(true)
  expect(alert.textContent).toContain('Timeout')
  await userEvent.click(view.getByTestId('try-again'))
  expect(retry).toHaveBeenCalledExactlyOnceWith()
  alert.parentElement!.style.height = '320px'
  await expect.poll(() => media.hidden).toBe(false)
  await view.unmount()
})

test('CKL2: без обработчика нет кнопки повтора, с обработчиком можно повторить загрузку', async () => {
  const labels = {
    loading: 'Loading',
    empty: 'No results',
    error: 'Could not load',
    retry: 'Retry',
  }
  const state = (onRetry?: () => void) => (
    <LoadErrorState
      size="compact"
      title={labels.error}
      retryLabel={labels.retry}
      description="Offline"
      onRetry={onRetry}
    />
  )
  const screen = await render(state())
  const alert = screen.getByRole('alert')
  expect(alert.element().textContent).toContain('Offline')
  expect(alert.element().querySelector('button')).toBeNull()
  const retry = vi.fn()
  await screen.rerender(state(retry))
  const button = screen.getByRole('button', { name: 'Retry' })
  expect(button.element().hasAttribute('data-testid')).toBe(false)
  await userEvent.click(button)
  expect(retry).toHaveBeenCalledExactlyOnceWith()
  await screen.rerender(<ListBoxSkeleton label={labels.loading} />)
  expect(screen.getByRole('status').element().textContent).toContain('Loading')
  await screen.rerender(<EmptyState size="compact" title={labels.empty} />)
  expect(screen.getByText('No results').element()).toBeTruthy()
  await screen.unmount()
})

test('UIC3: дополнение сохраняет ноль, разметку и выбор по всей строке', async () => {
  const toggle = vi.fn()
  const screen = await render(
    <ListBox
      id="places"
      label="Places"
      getOptionContent={({ option }) => ({
        end:
          option.value === 1 ? (
            0
          ) : option.value === 2 ? (
            <strong>West</strong>
          ) : (
            false
          ),
      })}
      options={[
        { value: 1, label: 'North' },
        { value: 2, label: 'South' },
        { value: 3, label: 'East' },
      ]}
      multiple
      value={[]}
      onValueChange={toggle}
    />,
  )
  const ends = screen
    .getByRole('listbox')
    .element()
    .querySelectorAll('[data-listbox-end]')
  expect(ends).toHaveLength(2)
  expect(ends[0]?.textContent).toBe('0')
  await userEvent.click(screen.getByText('West'))
  expect(toggle).toHaveBeenCalledExactlyOnceWith([2])
  await screen.unmount()
})
