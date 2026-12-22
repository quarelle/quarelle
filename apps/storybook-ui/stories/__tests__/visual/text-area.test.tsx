import { createRef } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { composeStories } from '@storybook/react-vite'
import { renderToString } from 'react-dom/server'
import { TextArea, type TextAreaProps } from '@quarelle/ui'
import { UiCanvas } from '../../../../../examples/storybook/shared/__mocks__/UiCanvas'
import * as stories from '../../UI.TextArea.stories'

const {
  TextAreaAutoSize: AutoSize,
  TextAreaOverflow: Overflow,
  TextAreaEvents: Events,
} = composeStories(stories)
afterEach(cleanup)

test('TXA1: Enter сохраняет абзацы, Escape отменяет, подтверждение только при выходе', async () => {
  const v = await render(<Events />)
  const [input, result] = v.container.querySelectorAll('textarea')
  const initial = input!.value
  await userEvent.fill(input!, 'one')
  await userEvent.keyboard('{End}{Enter}two')
  expect(input!.value).toBe('one\ntwo')
  expect(result!.value).toBe(initial)
  await userEvent.keyboard('{Escape}')
  expect(input!.value).toBe(initial)
  await userEvent.fill(input!, 'one\ntwo')
  await userEvent.keyboard('{Tab}')
  expect(result!.value).toBe('one\ntwo')
  await v.unmount()
  const commit = vi.fn()
  const keys = vi.fn()
  const view = await render(
    <>
      <TextArea label="About" onKeyDown={keys} onValueCommitted={commit} />
      <button>Next</button>
    </>,
  )
  const area = view.container.querySelector('textarea')!
  await userEvent.fill(area, 'abc')
  for (const options of [
    { ctrlKey: true },
    { metaKey: true },
    { isComposing: true },
  ]) {
    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
      ...options,
    })
    expect(area.dispatchEvent(event)).toBe(true)
  }
  expect(keys).toHaveBeenCalledTimes(3)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Tab}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('abc')
})

test('TXA2: три строки, рост, сужение, ограничение и удаление', async () => {
  const view = await render(<AutoSize />)
  const [fixed, auto] = view.container.querySelectorAll('textarea')
  expect(fixed!.rows).toBe(3)
  const height = fixed!.offsetHeight
  expect(auto!.offsetHeight).toBeGreaterThan(height)
  await userEvent.fill(auto!, 'a\nb\nc')
  expect(auto!.offsetHeight).toBe(height)
  await userEvent.keyboard('{End}{Enter}')
  expect(auto!.offsetHeight).toBeGreaterThan(height)
  await userEvent.fill(auto!, 'abc '.repeat(24))
  const wide = auto!.offsetHeight
  auto!.parentElement!.style.width = '120px'
  expect(auto!.offsetHeight).toBeGreaterThan(wide)
  await userEvent.fill(auto!, Array(20).fill('abc').join('\n'))
  const line = parseFloat(getComputedStyle(auto!).lineHeight)
  expect(Math.abs(auto!.offsetHeight - height - line * 5)).toBeLessThan(2)
  expect(auto!.scrollHeight).toBeGreaterThan(auto!.clientHeight)
  expect(fixed!.offsetHeight).toBe(height)
  await userEvent.clear(auto!)
  expect(auto!.offsetHeight).toBe(height)
})
test('TXA3: переносы, длина, проверка и сброс формы', async () => {
  const ref = createRef<HTMLTextAreaElement>()
  const view = await render(
    <form>
      <TextArea
        name="about"
        ref={ref}
        lang="ru"
        label="О себе"
        description="Для профиля"
        defaultValue={'a\r\nb'}
        required
        showCount
        maxLength={20}
      />
      <button type="reset">Reset</button>
    </form>,
  )
  const form = view.container.querySelector('form')!
  const area = ref.current!
  expect(area.labels[0]?.textContent).toContain('О себе')
  expect(new FormData(form).get('about')).toBe('a\nb')
  expect(form.textContent).toContain('3 / 20')
  await userEvent.clear(area)
  await userEvent.keyboard('{Tab}')
  expect(form.querySelector('[role=alert]')?.textContent).toBe(
    'Заполните поле.',
  )
  expect(form.textContent).toContain('Для профиля')
  form.reset()
  expect(area.value).toBe('a\nb')
  await expect.poll(() => form.querySelector('[role=alert]')).toBeNull()
})
test('TXA4: прокрутка, выделение и отправка readOnly без disabled', async () => {
  const view = await render(<Overflow />)
  const area = view.container.querySelectorAll('textarea')[1]!
  await userEvent.fill(area, 'x'.repeat(220))
  expect(area.scrollHeight).toBeGreaterThan(area.clientHeight)
  expect(area.scrollWidth).toBeLessThanOrEqual(area.clientWidth)
  area.setSelectionRange(0, area.value.length)
  expect(area.selectionEnd).toBe(220)
  await view.unmount()
  const pair = await render(
    <UiCanvas>
      <form>
        <TextArea name="one" label="One" readOnly defaultValue="abc" />
        <TextArea name="two" label="Two" disabled defaultValue="xyz" />
      </form>
    </UiCanvas>,
  )
  const form = pair.container.querySelector('form')!
  const first = form.querySelector('textarea')!
  first.focus()
  expect(document.activeElement).toBe(first)
  expect(Object.fromEntries(new FormData(form))).toEqual({ one: 'abc' })
})

test('TXA5: публичный контракт, SSR, ref и режимы высоты', async () => {
  const props: TextAreaProps = {
    label: 'About',
    defaultValue: 'one\ntwo',
    rows: 4,
  }
  // @ts-expect-error Fixed rows and automatic sizing are mutually exclusive.
  const incompatible: TextAreaProps = {
    label: 'About',
    rows: 2,
    autoSize: true,
  }
  expect(incompatible.rows).toBe(2)
  expect(renderToString(<TextArea {...props} />)).toContain('one\ntwo')
  const ref = createRef<HTMLTextAreaElement>()
  const view = await render(
    <UiCanvas>
      <TextArea {...props} ref={ref} />
    </UiCanvas>,
  )
  const node = view.container.querySelector('textarea')!
  expect(ref.current).toBe(node)
  expect(node.rows).toBe(4)
  const height = node.offsetHeight
  await view.rerender(
    <UiCanvas>
      <TextArea label="About" ref={ref} autoSize />
    </UiCanvas>,
  )
  await userEvent.fill(node, Array(12).fill('line').join('\n'))
  expect(ref.current).toBe(node)
  expect(node.offsetHeight).toBeGreaterThan(height * 2)
  expect(node.scrollHeight).toBeLessThanOrEqual(node.clientHeight + 1)
  await view.unmount()
  expect(ref.current).toBeNull()
})

test('TXA6: счётчик справа от подписи и внешняя ошибка до исправления', async () => {
  const commit = vi.fn()
  const field = (error?: string) => (
    <UiCanvas>
      <form lang="ru">
        <TextArea
          label="О себе"
          name="bio"
          maxLength={60}
          showCount
          required
          error={error}
          onValueCommitted={commit}
        />
        <button type="button">Next</button>
      </form>
    </UiCanvas>
  )
  const view = await render(field())
  const node = view.container.querySelector('textarea')!
  const label = node.labels[0]!
  const count = document.getElementById(node.getAttribute('aria-describedby')!)!
  expect(count.getBoundingClientRect().left).toBeGreaterThan(
    label.getBoundingClientRect().right,
  )
  node.focus()
  await userEvent.keyboard('{Tab}')
  expect(view.container.querySelector('[role=alert]')?.textContent).toBe(
    'Заполните поле.',
  )
  await userEvent.fill(node, 'one\ntwo')
  expect(count.textContent).toBe('7 / 60')
  await view.rerender(field('Исправьте описание.'))
  await userEvent.keyboard('{Tab}')
  expect(node.validity.customError).toBe(true)
  expect(commit).not.toHaveBeenCalled()
  await view.rerender(field())
  node.focus()
  await userEvent.keyboard('{Tab}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('one\ntwo')
})
