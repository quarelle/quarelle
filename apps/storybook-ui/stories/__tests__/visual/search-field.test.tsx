import { createRef, useState } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  Button,
  Form,
  Popover,
  SearchField,
  UiLocaleProvider,
} from '@quarelle/ui'
import { composeStories } from '@storybook/react-vite'
import * as stories from '../../UI.SearchField.stories'

afterEach(cleanup)
const input = () =>
  document.querySelector<HTMLInputElement>('input[type=search]')!
test('QSF1: controlled input and localized clearing preserve focus', async () => {
  const ref = createRef<HTMLInputElement>()
  const changed = vi.fn()
  function Controlled() {
    const [value, setValue] = useState('Paris')
    return (
      <UiLocaleProvider lang="ru" messages={{ clearSearch: 'Удалить запрос' }}>
        <SearchField
          ref={ref}
          label="Город"
          value={value}
          onValueChange={next => {
            changed(next)
            setValue(next)
          }}
        />
      </UiLocaleProvider>
    )
  }
  await render(<Controlled />)
  expect(ref.current).toBe(input())
  expect(input().getAttribute('aria-label')).toBe('Город')
  await userEvent.click(
    document.querySelector('button[aria-label="Удалить запрос"]')!,
  )
  expect(document.activeElement).toBe(input())
  expect(input().value).toBe('')
  expect(changed.mock.calls).toEqual([['']])
  await userEvent.keyboard('a{Backspace}')
  expect(changed.mock.calls).toEqual([[''], ['a'], ['']])
  expect(document.querySelector('button')).toBeNull()
})

test('QSF2: Enter has one owner and form reset does not search', async () => {
  const search = vi.fn(),
    submit = vi.fn(),
    change = vi.fn()
  const view = await render(
    <Form
      onSubmit={e => {
        e.preventDefault()
        submit()
      }}
    >
      <SearchField
        label="City"
        defaultValue="Paris"
        onValueChange={change}
        onSearch={search}
      />
      <button type="submit">Go</button>
      <button type="reset">Reset</button>
    </Form>,
  )
  await userEvent.fill(input(), ' Lyon ')
  await userEvent.keyboard('{Enter}')
  expect(search.mock.calls).toEqual([[' Lyon ']])
  await userEvent.keyboard('{Escape}{Enter}')
  expect(search.mock.calls[1]).toEqual([''])
  await userEvent.click(document.querySelector('button[type=reset]')!)
  await expect.poll(() => input().value).toBe('Paris')
  expect(change.mock.calls).toEqual([[' Lyon '], ['']])
  expect(search).toHaveBeenCalledTimes(2)
  expect(submit).not.toHaveBeenCalled()
  await view.unmount()
  const { SearchFieldForm } = composeStories(stories)
  await render(<SearchFieldForm />)
  await userEvent.fill(input(), 'Oslo')
  await userEvent.keyboard('{Enter}')
  await expect
    .poll(() => document.querySelector('output')?.textContent)
    .toBe('Oslo')
})

test('QSF3: composing and handled keys are ignored, Escape clears before dismissing', async () => {
  const search = vi.fn()
  await render(
    <Popover>
      <Popover.Trigger>
        <Button>Open</Button>
      </Popover.Trigger>
      <Popover.Content label="Cities">
        <Popover.Body>
          <div
            onKeyDownCapture={e => {
              if (e.altKey) e.preventDefault()
            }}
          >
            <SearchField label="City" defaultValue="Paris" onSearch={search} />
          </div>
        </Popover.Body>
      </Popover.Content>
    </Popover>,
  )
  await userEvent.click(document.querySelector('button')!)
  await expect.poll(input).toBeTruthy()
  await userEvent.click(input())
  for (const init of [
    { isComposing: true },
    { altKey: true },
    { repeat: true },
  ])
    input().dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    )
  input().dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      isComposing: true,
      bubbles: true,
      cancelable: true,
    }),
  )
  expect(input().value).toBe('Paris')
  await userEvent.keyboard('{Escape}')
  expect(input().value).toBe('')
  expect(document.activeElement).toBe(input())
  await userEvent.keyboard('{Escape}')
  await expect.poll(input).toBeNull()
  expect(search).not.toHaveBeenCalled()
})
test('QSF4: locked inputs do not offer clearing', async () => {
  await render(
    <>
      <SearchField label="A" readOnly defaultValue="abc" />
      <SearchField label="B" disabled defaultValue="abc" />
    </>,
  )
  expect(document.querySelector('button')).toBeNull()
  await userEvent.click(input())
  await userEvent.keyboard('{Escape}')
  expect(input().value).toBe('abc')
  expect(document.querySelector('input:disabled')).toBeTruthy()
})
