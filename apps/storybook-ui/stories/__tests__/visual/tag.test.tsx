import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'
import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as tags from '../../UI.Tag.stories'
import { Tag, TagGroup, type TagItem } from '@quarelle/ui'
import * as combos from '../../UI.Combobox.stories'
const { TagRemoval: Removal, TagFixed: Fixed } = composeStories(tags)
const { ComboboxMultiple: Multiple, ComboboxOverflow: Overflow } =
  composeStories(combos)
const buttons = () =>
  Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tag] button'))
const input = () => document.querySelector<HTMLInputElement>('[role=combobox]')!
test('TGP1: removable tags have round controls and keep keyboard focus on removal', async () => {
  await render(<Removal />)
  const [a, b, c] = buttons()
  const tag = a!.closest<HTMLElement>('[data-tag]')!
  expect(getComputedStyle(tag).paddingInlineStart).toBe('8px')
  expect(getComputedStyle(tag).fontWeight).toBe('400')
  expect(getComputedStyle(tag).fontSize).toBe('12px')
  expect(tag.offsetHeight).toBe(24)
  expect(getComputedStyle(a!).borderRadius).toBe('50%')
  expect(a!.offsetHeight).toBe(a!.offsetWidth)
  a!.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(b)
  await userEvent.keyboard('{Delete}')
  expect(document.activeElement).toBe(c)
  await userEvent.click(a!)
  expect(buttons()).toHaveLength(3)
  await userEvent.keyboard('{Delete}{Delete}{Delete}')
  expect(document.activeElement?.getAttribute('role')).toBe('group')
})
test('TGP2: two presses to remove, last removal returns to search', async () => {
  await render(<Multiple />)
  await userEvent.click(input())
  expect(buttons()).toHaveLength(2)
  await userEvent.keyboard('x{Backspace}')
  expect(document.activeElement).toBe(input())
  await userEvent.keyboard('{Backspace}')
  expect(buttons()).toHaveLength(2)
  expect(document.activeElement).toBe(buttons()[1])
  await userEvent.keyboard('{Backspace}')
  expect(buttons()).toHaveLength(1)
  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(input())
  expect(buttons()).toHaveLength(0)
})
test('TGP3: collapsed summary expands into three scrollable lines', async () => {
  await render(<Overflow />)
  const frame = input().parentElement!
  const h = frame.offsetHeight
  await expect
    .poll(() => document.querySelector('[data-more]')?.textContent)
    .toMatch(/^\+\d+$/)
  await userEvent.click(input())
  await expect.poll(() => frame.offsetHeight).toBe(88)
  expect(frame.scrollHeight).toBeGreaterThan(frame.clientHeight)
  expect(frame.scrollWidth).toBe(frame.clientWidth)
  expect(frame.scrollTop).toBeGreaterThan(0)
  expect(input().getBoundingClientRect().bottom).toBeLessThanOrEqual(
    frame.getBoundingClientRect().bottom,
  )
  await userEvent.keyboard('abc')
  await userEvent.click(buttons().at(-1)!)
  expect(input().value).toBe('abc')
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(input())
  input().blur()
  await expect.poll(() => frame.offsetHeight).toBe(h)
})
test('IXS2: the entire reserved square removes the tag without extending beyond it', async () => {
  await render(<Removal />)
  const button = buttons()[0]!
  const tag = button.closest<HTMLElement>('[data-tag]')!
  const box = button.getBoundingClientRect()
  const bounds = tag.getBoundingClientRect()
  expect(box.width).toBe(20)
  expect(box.top - bounds.top).toBe(2)
  expect(bounds.bottom - box.bottom).toBe(2)
  expect(bounds.right - box.right).toBe(2)
  expect(
    box.left - tag.querySelector('span')!.getBoundingClientRect().right,
  ).toBeCloseTo(4, 0)
  const hit = (x: number, y: number) =>
    document.elementFromPoint(x, y)?.closest('button')
  for (const x of [box.left - 1, box.right + 1]) {
    for (const y of [box.top - 1, box.bottom + 1])
      expect(hit(x, y)).toBe(button)
  }
  expect(hit(box.left - 3, box.top + 10)).not.toBe(button)
  expect(hit(box.right + 3, box.top + 10)).not.toBe(button)
  await userEvent.click(tag, { position: { x: tag.offsetWidth - 1, y: 12 } })
  expect(buttons()).toHaveLength(4)
  expect(button.isConnected).toBe(false)
})
test('TAG1: only removable keys trigger the controlled callback', async () => {
  const items: TagItem<string | number | boolean>[] = [
    { value: 1, label: 'One' },
    { value: false, label: 'Fixed', removable: false },
    { value: '1', label: 'String' },
    { value: true, label: 'Boolean' },
  ]
  const removed: (string | number | boolean)[] = []
  await render(
    <>
      <TagGroup label="Static" items={items} />
      <TagGroup
        label="Editable"
        items={items}
        onRemove={key => removed.push(key)}
      />
    </>,
  )
  expect(buttons()).toHaveLength(3)
  for (const button of buttons()) await userEvent.click(button)
  expect(removed).toEqual([1, '1', true])
  expect(document.querySelectorAll('[data-tag]')).toHaveLength(8)
})
test('TAG2: navigation skips fixed labels and exits after removing the last action', async () => {
  await render(<Fixed />)
  expect(buttons()).toHaveLength(2)
  const [first, last] = buttons()
  first!.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{ArrowLeft}{Delete}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{Backspace}')
  expect(buttons()).toHaveLength(0)
  expect(document.querySelectorAll('[data-tag]')).toHaveLength(3)
  expect(document.activeElement?.getAttribute('role')).toBe('group')
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(document.querySelector('button'))
})
test('a start-aligned tag group fits its grid track and preserves the remove button', async () => {
  const label = 'Central distribution warehouse for the Moscow region'
  const view = await render(
    <div
      className="qrl-theme"
      style={{
        display: 'grid',
        width: 180,
        gridTemplateColumns: 'minmax(0, 1fr)',
        justifyItems: 'start',
      }}
    >
      <TagGroup
        items={[
          { value: 'a', label },
          { value: 'b', label, removable: false },
        ]}
        label="Warehouses"
        onRemove={() => {}}
      />
    </div>,
  )
  const group = view.container.querySelector<HTMLElement>('[role="group"]')!
  expect(group.clientWidth).toBe(180)
  expect(group.scrollWidth).toBe(group.clientWidth)
  const [first, second] = group.querySelectorAll<HTMLElement>('[data-tag]')
  expect(second!.offsetTop).toBeGreaterThan(first!.offsetTop)
  const button = first!.querySelector('button')!
  expect(button.offsetWidth).toBe(20)
  expect(button.getAttribute('aria-label')).toContain(label)
  for (const tag of [first!, second!]) {
    const text = tag.firstElementChild!
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
    expect(getComputedStyle(text).textOverflow).toBe('ellipsis')
  }
})

const longLabel = 'Central distribution warehouse for the Moscow region'
const hint = () => document.querySelector('[data-tooltip-popup]')?.textContent
test('TAG7: only the clipped standalone label is a tab stop', async () => {
  const view = await render(
    <div className="qrl-theme" style={{ width: 160 }}>
      <button>Before</button>
      <Tag>Short</Tag>
      <Tag>{longLabel}</Tag>
      <button>After</button>
    </div>,
  )
  const [before, after] = view.container.querySelectorAll('button')
  const labels = view.container.querySelectorAll('[data-tag-label]')
  before!.focus()
  await userEvent.tab()
  expect(document.activeElement).toBe(labels[1])
  await expect.poll(hint).toBe(longLabel)
  await userEvent.tab()
  expect(document.activeElement).toBe(after)
})

test('TAG8: arrows reveal clipped fixed labels without adding a tab stop or removing the item', async () => {
  const removed: string[] = []
  const view = await render(
    <div className="qrl-theme" style={{ width: 165 }}>
      <button>Before</button>
      <TagGroup
        label="Warehouses"
        items={[
          { value: 'a', label: 'Kazan' },
          { value: 'b', label: longLabel, removable: false },
          { value: 'c', label: 'Omsk', removable: false },
          { value: 'd', label: 'Moscow' },
        ]}
        onRemove={key => removed.push(key)}
      />
      <button>After</button>
    </div>,
  )
  const [before, first, last, after] = view.container.querySelectorAll('button')
  const fixed =
    view.container.querySelectorAll<HTMLElement>('[data-tag-label]')[1]!
  before!.focus()
  await userEvent.tab()
  expect(document.activeElement).toBe(first)
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(fixed)
  await expect.poll(hint).toBe(longLabel)
  await userEvent.keyboard('{Escape}{Delete}{Backspace}')
  await expect.poll(hint).toBeUndefined()
  expect(document.activeElement).toBe(fixed)
  expect(removed).toEqual([])
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(fixed)
  await userEvent.tab()
  expect(document.activeElement).toBe(after)
  const frame = view.container.firstElementChild as HTMLElement
  frame.style.width = '600px'
  await expect.poll(() => fixed.hasAttribute('tabindex')).toBe(false)
  first!.focus()
  await userEvent.keyboard('{ArrowRight}{Delete}')
  expect(removed).toEqual(['d'])
})

test('TAG9: static groups recalculate their single tab stop on resize and rename', async () => {
  const group = (name: string) => (
    <div className="qrl-theme" style={{ width: 160 }}>
      <TagGroup
        label="Warehouses"
        items={[
          { value: 'a', label: name },
          { value: 'b', label: 'Kazan' },
        ]}
      />
    </div>
  )
  const view = await render(group(longLabel))
  const frame = view.container.firstElementChild as HTMLElement
  const stops = () => frame.querySelectorAll('[tabindex="0"]').length
  await expect.poll(stops).toBe(1)
  frame.style.width = '540px'
  await expect.poll(stops).toBe(0)
  frame.style.width = '160px'
  await expect.poll(stops).toBe(1)
  await view.rerender(group('Omsk'))
  await expect.poll(stops).toBe(0)
})

test('the last removal leaves focus on the remaining clipped fixed label', async () => {
  const group = (removable: boolean) => (
    <div className="qrl-theme" style={{ width: 160 }}>
      <TagGroup<string | number>
        label="Warehouses"
        items={[
          ...(removable ? [{ value: 1, label: 'Kazan' }] : []),
          { value: '1', label: longLabel, removable: false },
        ]}
        onRemove={() => {}}
      />
    </div>
  )
  const view = await render(group(true))
  buttons()[0]!.focus()
  await userEvent.keyboard('{Delete}')
  await view.rerender(group(false))
  const name = view.container.querySelector('[data-tag] [data-tag-label]')
  expect(document.activeElement).toBe(name)
  expect(name?.textContent).toBe(longLabel)
  expect(name?.getAttribute('tabindex')).toBe('0')
})

test('TAG3: the clipped label resolves the provided tooltip surface', async () => {
  const { TagOverflow } = composeStories(tags)
  const Surface = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
    function Surface(props, ref) {
      return <div {...props} ref={ref} data-tag-surface="" />
    },
  )
  await render(
    <UiComponentsProvider components={{ Tooltip: Surface }}>
      <TagOverflow />
    </UiComponentsProvider>,
  )
  const text = Array.from(
    document.querySelectorAll<HTMLElement>('[data-tag] > span:first-child'),
  ).find(el => el.scrollWidth > el.clientWidth)!
  await userEvent.hover(text)
  await expect
    .poll(() => document.querySelector('[data-tag-surface]')?.textContent)
    .toBe(text.textContent)
})

test('TAG4: the controlled tag reports each request immediately', async () => {
  let calls = 0
  await render(<Tag onRemove={() => calls++}>City</Tag>)
  const [button] = buttons()
  button!.focus()
  await userEvent.keyboard('{Delete}{Backspace}')
  expect(calls).toBe(2)
  expect(
    document.querySelector('[aria-busy=true],[data-pending-arc]'),
  ).toBeNull()
})

test('TAG5: restoring a tag does not steal focus from its neighbor', async () => {
  const group = (keys: number[]) => (
    <TagGroup
      label="Cities"
      items={keys.map(value => ({ value, label: String(value) }))}
      onRemove={() => {}}
    />
  )
  const view = await render(group([1, 2]))
  const last = buttons()[1]!
  last.focus()
  await view.rerender(group([2]))
  await view.rerender(group([1, 2]))
  expect(document.activeElement).toBe(last)
})

test('TAG6: controlled removal respects later navigation', async () => {
  const calls: number[] = []
  const group = (keys: number[]) => (
    <>
      <TagGroup
        label="Cities"
        items={keys.map(value => ({ value, label: String(value) }))}
        onRemove={key => calls.push(key)}
      />
      <button type="button" data-after-tags="">
        After
      </button>
    </>
  )
  const view = await render(group([1, 2, 3]))
  const [, second, last] = buttons()
  second!.focus()
  await userEvent.keyboard('{Delete}')
  expect(document.activeElement).toBe(second)
  await view.rerender(group([1, 2, 3]))
  expect(document.activeElement).toBe(second)
  await userEvent.keyboard('{Backspace}')
  expect(calls).toEqual([2, 2])
  await view.rerender(group([1, 3]))
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{Delete}')
  await userEvent.tab()
  const after = document.querySelector('[data-after-tags]')
  expect(document.activeElement).toBe(after)
  await view.rerender(group([1]))
  expect(document.activeElement).toBe(after)
})
