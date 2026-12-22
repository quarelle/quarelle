import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { TagGroup, Combobox, Tag } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const long = 'Central distribution warehouse for the Moscow region'
const button = (name: string) =>
  Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-tag] button'),
  ).find(
    node =>
      node.closest('[data-tag]')?.querySelector('[data-tag-label]')
        ?.textContent === name,
  )!
const label = () =>
  document.querySelector<HTMLElement>(
    '[data-tag] > [data-tag-label][tabindex]',
  )!
const input = () => document.querySelector<HTMLInputElement>('[role=combobox]')!
const focus = () => document.activeElement
const ignore = () => {}
function group(keys = 'abcd', fixed = false, width = 165) {
  return (
    <div style={{ width }}>
      <TagGroup
        label="Cities"
        items={keys.split('').map(value => ({
          value,
          label: value === 'b' ? long : value,
          removable: !(value === 'b' && fixed),
        }))}
        onRemove={ignore}
      />
      <button id="outside">After</button>
    </div>
  )
}
function combo(
  value: string[],
  fixed = false,
  onValueChange: (keys: string[]) => void = ignore,
) {
  return (
    <Combobox<string>
      multiple
      label="Cities"
      value={value}
      onValueChange={onValueChange}
      options={['a', 'b', 'c'].map(key => ({
        label: key,
        value: key,
        removable: !fixed || key !== 'c',
      }))}
    />
  )
}
test('A newly fixed tag keeps focus on its clipped label and falls back when it fits', async () => {
  const v = await render(group())
  button(long).focus()
  await v.rerender(group('abcd', true))
  await expect.poll(focus).toBe(label())
  await v.rerender(group('abcd', true, 700))
  await expect.poll(focus).toBe(button('c'))
  await userEvent.keyboard('{ArrowRight}')
  expect(focus()).toBe(button('d'))
})
test('Resizing an already fixed label restores a single tab stop', async () => {
  const v = await render(group('abcd', true))
  label().focus()
  await v.rerender(group('abcd', true, 700))
  await expect.poll(focus).toBe(button('c'))
  expect(document.querySelectorAll('[data-tag] [tabindex="0"]')).toHaveLength(1)
})
test('TAG10: Removing a focused fixed label preserves arrow navigation', async () => {
  const v = await render(group('abcd', true))
  label().focus()
  await v.rerender(group('acd'))
  expect(focus()).toBe(button('c'))
  await userEvent.keyboard('{ArrowLeft}')
  expect(focus()).toBe(button('a'))
})
test('Restoration follows the previous keys through insertions and ignores external focus', async () => {
  const v = await render(group())
  button(long).focus()
  await v.rerender(group('xacd'))
  expect(focus()).toBe(button('c'))
  const after = document.getElementById('outside')!
  after.focus()
  await v.rerender(group('d'))
  expect(focus()).toBe(after)
})
test('CBO8: Combobox waits for the controlled update, follows external removal and returns to search', async () => {
  const change = vi.fn()
  const v = await render(combo(['a', 'b', 'c'], false, change))
  await userEvent.click(input())
  await userEvent.keyboard('{ArrowLeft}{Delete}')
  expect(change).toHaveBeenCalledWith(['a', 'b'])
  expect(focus()).toBe(button('c'))
  await v.rerender(combo(['a', 'b']))
  expect(focus()).toBe(button('b'))
  await v.rerender(combo([]))
  expect(focus()).toBe(input())
})
test('Combobox keeps the field active when the focused option becomes fixed', async () => {
  const v = await render(combo(['a', 'b', 'c']))
  await userEvent.click(input())
  await userEvent.keyboard('{ArrowLeft}')
  await v.rerender(combo(['a', 'b', 'c'], true))
  expect(focus()).toBe(button('b'))
  await userEvent.keyboard('{ArrowRight}')
  expect(focus()).toBe(input())
})
test('Enter held across the last removal does not select a search result', async () => {
  const change = vi.fn()
  function Field() {
    const [keys, setKeys] = useState(['a'])
    return combo(keys, false, next => {
      change(next)
      setKeys(next)
    })
  }
  await render(<Field />)
  await userEvent.click(input())
  await userEvent.keyboard('{ArrowDown}{ArrowLeft}')
  expect(focus()).toBe(button('a'))
  await userEvent.keyboard('{Enter>2/}')
  expect(focus()).toBe(input())
  expect(change.mock.calls).toEqual([[[]]])
  await userEvent.keyboard('{Enter}')
  expect(change).toHaveBeenCalledTimes(2)
})
test('Key type and the prior order determine the surviving neighbor', async () => {
  const mixed = (keys: (string | number | boolean)[]) => (
    <TagGroup
      label="Cities"
      items={keys.map(value => ({ value, label: typeof value }))}
      onRemove={ignore}
    />
  )
  const v = await render(mixed([1, '1', false]))
  button('string').focus()
  await v.rerender(mixed([false, 1]))
  expect(focus()).toBe(button('boolean'))
})
test.each(['group', 'field', 'standalone'])(
  'Holding Enter cannot delete twice in %s',
  async kind => {
    const change = vi.fn()
    function Example() {
      const [keys, setKeys] = useState(['a', 'b', 'c'])
      if (kind === 'standalone') return <Tag onRemove={change}>a</Tag>
      if (kind === 'field')
        return combo(keys, false, next => {
          change(next)
          setKeys(next)
        })
      return (
        <TagGroup
          label="Cities"
          items={keys.map(value => ({ value, label: value }))}
          onRemove={key => {
            change(key)
            setKeys(keys.filter(v => v !== key))
          }}
        />
      )
    }
    await render(<Example />)
    if (kind === 'field') await userEvent.click(input())
    button('a').focus()
    await userEvent.keyboard('{Enter>2/}')
    expect(change).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{Enter}')
    expect(change).toHaveBeenCalledTimes(2)
  },
)
