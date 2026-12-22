import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { test, expect, vi } from 'vitest'
import { ListItem } from '@quarelle/ui'
import { useState, useRef } from 'react'

const records = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-list-item]'))
const buttons = (record: HTMLElement) => record.querySelectorAll('button')

test('LITM1: статическая запись освобождает место маркера', async () => {
  await render(
    <div className="data-grid-theme">
      <ListItem title="One">{0}</ListItem>
      <ListItem title="Two" start="•" end="12:30" />
    </div>,
  )
  const [first, second] = records()
  expect(first.textContent).toBe('One0')
  expect(first.tabIndex).toBe(-1)
  expect(buttons(first)).toHaveLength(0)
  expect(second.querySelector('[aria-hidden]')?.textContent).toBe('•')
  const left = (el: HTMLElement) =>
    el.querySelector('[data-popup-entry-label]')!.getBoundingClientRect().left
  expect(left(first)).toBeLessThan(left(second))
})

test('LITM2: основная и дополнительная кнопки независимы', async () => {
  const open = vi.fn(),
    save = vi.fn()
  await render(
    <ListItem
      title="Project"
      onAction={open}
      actions={
        <button type="button" onClick={save}>
          Save
        </button>
      }
    >
      Updated
    </ListItem>,
  )
  const [primary, extra] = buttons(records()[0])
  expect(primary.contains(extra)).toBe(false)
  expect(
    document.getElementById(primary.getAttribute('aria-describedby')!)
      ?.textContent,
  ).toBe('Updated')
  primary.focus()
  await userEvent.keyboard('{Enter}{Tab}')
  expect(document.activeElement).toBe(extra)
  await userEvent.keyboard(' ')
  expect(open).toHaveBeenCalledTimes(1)
  expect(save).toHaveBeenCalledTimes(1)
})

const titles = [
  'Plan',
  'Meeting notes from the development team and outstanding questions',
  'Schedule',
]
function RemovableList() {
  const [items, setItems] = useState(titles)
  const list = useRef<HTMLUListElement>(null)
  const restore = useRef<HTMLButtonElement>(null)
  function remove(index: number) {
    const controls = list.current!.querySelectorAll('button')
    const next = controls[index + 1] ?? controls[index - 1] ?? restore.current
    next?.focus()
    setItems(items.filter((_, i) => i !== index))
  }
  return (
    <div className="data-grid-theme">
      <ul ref={list} style={{ width: 240 }}>
        {items.map((title, index) => (
          <li key={title}>
            <ListItem
              title={title}
              actions={
                <button type="button" onClick={() => remove(index)}>
                  Delete
                </button>
              }
            />
          </li>
        ))}
      </ul>
      <button type="button" ref={restore} onClick={() => setItems(titles)}>
        Restore
      </button>
    </div>
  )
}

test('LITM3: перенос подписи и фокус после удаления', async () => {
  await render(<RemovableList />)
  const [first, middle, last] = records()
  expect(middle.clientHeight).toBeGreaterThan(first.clientHeight)
  expect(middle.scrollWidth).toBeLessThanOrEqual(middle.clientWidth)
  await userEvent.click(buttons(middle)[0])
  expect(document.activeElement).toBe(buttons(last)[0])
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(buttons(first)[0])
  await userEvent.keyboard('{Enter}')
  expect(records()).toHaveLength(0)
  expect(document.activeElement?.textContent).toBe('Restore')
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => records().length).toBe(3)
})
