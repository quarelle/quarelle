import { createRef, useState } from 'react'
import { renderToString } from 'react-dom/server'
import { composeStories } from '@storybook/react-vite'
import { afterEach, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { cleanup, render } from 'vitest-browser-react'
import {
  Field,
  NumberField,
  TextField,
  type TextFieldProps,
} from '@quarelle/ui'
import { FieldLayout } from '../../../../../libs/ui/field/src/layout/FieldLayout'
import * as publicStories from '../../UI.TextField.stories'
import { UiCanvas } from '../../../../../examples/storybook/shared/__mocks__/UiCanvas'

function ComposedField() {
  const [name, setName] = useState('')
  return (
    <FieldLayout
      label="Name"
      description="No @ symbol"
      counter={name.length + ' / 40'}
      error={name.includes('@') ? 'Invalid name' : undefined}
    >
      {bindings => (
        <Field
          {...bindings}
          maxLength={40}
          value={name}
          onChange={event => setName(event.currentTarget.value)}
        />
      )}
    </FieldLayout>
  )
}
const {
  TextFieldInputTypes: InputTypes,
  TextFieldForm: Form,
  TextFieldOverflow: Overflow,
} = composeStories(publicStories)
afterEach(cleanup)

test('TXFP1: подпись, описание и ошибка у обеих реализаций, общая разметка числа', async () => {
  const view = await render(
    <>
      <Form />
      <UiCanvas>
        <ComposedField />
      </UiCanvas>
    </>,
  )
  const profile = view.container.querySelector<HTMLInputElement>(
    'input[name=profile]',
  )!
  expect(profile.required).toBe(true)
  const manual = view.container.querySelector<HTMLInputElement>(
    'input[maxlength="40"]:not([name])',
  )!
  for (const input of [profile, manual]) {
    expect(input.labels?.length).toBe(1)
    const [descriptionId, countId] = input
      .getAttribute('aria-describedby')!
      .split(' ') as [string, string]
    const description = document.getElementById(descriptionId)!
    expect(description.textContent).toBeTruthy()
    await userEvent.fill(input, '@name')
    const ids = input.getAttribute('aria-describedby')!.split(' ')
    expect(ids).toHaveLength(3)
    expect(ids[2]).toBe(countId)
    const error = document.getElementById(ids[0]!)!
    expect(error.role).toBe('alert')
    expect(error.compareDocumentPosition(description)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    expect(ids[1]).toBe(descriptionId)
    await expect
      .poll(
        () =>
          error.getBoundingClientRect().bottom -
          description.getBoundingClientRect().top,
      )
      .toBeLessThanOrEqual(0)
    await userEvent.fill(input, 'name')
    expect(input.getAttribute('aria-describedby')).toBe(
      descriptionId + ' ' + countId,
    )
    expect(error.isConnected).toBe(false)
    expect(document.getElementById(descriptionId)).toBe(description)
    expect(input.getAttribute('aria-invalid')).not.toBe('true')
  }
  await view.rerender(
    <UiCanvas>
      <FieldLayout label="Seats" description="From 1 to 20" required>
        {bindings => (
          <NumberField
            {...bindings}
            defaultValue={2}
            min={1}
            max={20}
            maxFractionDigits={0}
          />
        )}
      </FieldLayout>
    </UiCanvas>,
  )
  const amount = view.container.querySelector('input')!
  expect(amount.labels?.length).toBe(1)
  expect(amount.required).toBe(true)
  expect(
    document.getElementById(amount.getAttribute('aria-describedby')!)
      ?.textContent,
  ).toBe('From 1 to 20')
  amount.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(amount.value).toBe('3')
})

test('TXFP2: отмена, IME, действия группы и подтверждение без повтора', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  const view = await render(
    <UiCanvas>
      <TextField
        label="Name"
        defaultValue="Ann"
        onValueChange={change}
        onValueCommitted={commit}
        end={<button type="button">Action</button>}
      />
      <button>Outside</button>
    </UiCanvas>,
  )
  const input = view.container.querySelector('input')!
  await userEvent.fill(input, 'Anna')
  for (const key of ['Enter', 'Escape'])
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true }),
    )
  expect(input.value).toBe('Anna')
  await userEvent.keyboard('{Tab}{Enter}')
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(input.value).toBe('Ann')
  expect(change).toHaveBeenLastCalledWith('Ann')
  input.focus()
  await userEvent.clear(input)
  expect(change).toHaveBeenLastCalledWith('')
  await userEvent.keyboard('{Enter}{Tab}{Tab}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('')
  await userEvent.fill(input, 'New')
  await userEvent.keyboard('{Tab}{Tab}')
  expect(commit.mock.calls).toEqual([[''], ['New']])
})

test('TXFP5: внешняя замена становится новой исходной строкой', async () => {
  const commit = vi.fn()
  function Editor({ external }: { external?: string }) {
    const [value, setValue] = useState('Ann')
    return (
      <TextField
        label="Name"
        value={external ?? value}
        onValueChange={setValue}
        onValueCommitted={commit}
      />
    )
  }
  const view = await render(<Editor />)
  const input = view.container.querySelector('input')!
  await userEvent.fill(input, 'Alex')
  await view.rerender(<Editor external="Sam" />)
  expect(input.value).toBe('Sam')
  await userEvent.keyboard('{Escape}{Enter}')
  expect(commit).not.toHaveBeenCalled()
})

test('TXFP3: Enter отправляет имя один раз, ошибка и пустое имя блокируют форму', async () => {
  const view = await render(<Form />)
  const form = view.container.querySelector('form')!
  const submit = vi.fn()
  form.addEventListener('submit', submit)
  const input = form.querySelector('input')!
  await userEvent.click(form.querySelector('button')!)
  expect(document.activeElement).toBe(input)
  expect(input.value).toBe('')
  expect(submit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}')
  expect(input.validity.valueMissing).toBe(true)
  expect(form.querySelector('[role=alert]')).toBeTruthy()
  await userEvent.fill(input, '@name')
  await userEvent.keyboard('{Enter}')
  expect(input.validity.customError).toBe(true)
  expect(submit).not.toHaveBeenCalled()
  await userEvent.fill(input, 'Anna')
  await userEvent.keyboard('{Enter}{Tab}')
  expect(submit).toHaveBeenCalledTimes(1)
  expect(form.querySelectorAll('output')[1]!.textContent).toContain('Anna')
  expect(new FormData(form).get('profile')).toBe('Anna')
  await userEvent.fill(input, 'Ira')
  await userEvent.click(form.querySelector('button[type=submit]')!)
  expect(submit).toHaveBeenCalledTimes(2)
  expect(form.querySelectorAll('output')[1]!.textContent).toContain('Ira')
})

test('TXFP4: длина, сериализация, узкое поле и серверная разметка', async () => {
  const fields = (
    <form>
      <span id="policy">Policy</span>
      <TextField
        label="Name"
        id="name"
        name="name"
        showCount
        maxLength={4}
        description="Public"
        aria-describedby="policy"
      />
      <TextField label="City" name="city" readOnly defaultValue="Paris" />
      <TextField label="Code" name="code" disabled defaultValue="123" />
    </form>
  )
  expect(renderToString(fields)).toContain('for="name"')
  const view = await render(fields)
  const [input, city, code] = view.container.querySelectorAll('input')
  expect(input!.getAttribute('aria-describedby')).toContain(' policy')
  await userEvent.fill(input!, 'abcdef')
  expect(input!.value).toBe('abcd')
  expect(view.container.textContent).toContain('4 / 4')
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(city)
  expect(code!.disabled).toBe(true)
  expect(
    Object.fromEntries(new FormData(view.container.querySelector('form')!)),
  ).toEqual({ name: 'abcd', city: 'Paris' })
  await view.unmount()
  const narrow = await render(<Overflow />)
  const [wide, long] = narrow.container.querySelectorAll('input')
  expect(wide!.value).toBe(long!.value)
  expect(wide!.scrollWidth).toBeLessThanOrEqual(wide!.clientWidth)
  if (!long) throw new Error('Missing constrained field')
  expect(long.scrollWidth).toBeGreaterThan(long.clientWidth)
  long.focus()
  await userEvent.keyboard('{End}')
  expect(long.selectionStart).toBe(long.value.length)
})

test('TXFP6: счётчик независим от ограничения длины', async () => {
  const view = await render(
    <TextField label="Name" defaultValue="🙂" maxLength={2} />,
  )
  const input = view.container.querySelector('input')!
  expect(view.container.textContent).toBe('Name')
  input.focus()
  await view.rerender(<TextField label="Name" showCount />)
  expect(document.activeElement).toBe(input)
  expect(
    document.getElementById(input.getAttribute('aria-describedby')!)
      ?.textContent,
  ).toBe('2')
  await userEvent.fill(input, 'Anna')
  expect(view.container.textContent).toBe('Name4')
  await view.rerender(<TextField label="Name" showCount maxLength={4} />)
  expect(view.container.textContent).toBe('Name4 / 4')
  expect(input.validity.valid).toBe(true)
})

test('TXFP7: очистка сохраняет сессию правки и соседнее действие', async () => {
  const change = vi.fn()
  const commit = vi.fn()
  const view = await render(
    <UiCanvas>
      <TextField
        label="Name"
        defaultValue="Ann"
        clearable
        start="@"
        end={<button type="button">End</button>}
        onValueChange={change}
        onValueCommitted={commit}
      />
      <TextField label="City" clearable defaultValue="London" readOnly />
      <TextField label="Code" clearable defaultValue="1" disabled />
    </UiCanvas>,
  )
  const input = view.container.querySelector('input')!
  const buttons = () => view.container.querySelectorAll('button')
  expect(buttons()).toHaveLength(2)
  const end = buttons()[0]!
  expect(end.textContent).toBe('End')
  expect(end.getBoundingClientRect().right).toBeLessThanOrEqual(
    buttons()[1]!.getBoundingClientRect().left,
  )
  await userEvent.fill(input, 'Anna')
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(end)
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(buttons()[1])
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(input)
  expect(input.value).toBe('')
  expect(change.mock.calls).toEqual([['Anna'], ['']])
  expect(buttons()).toHaveLength(1)
  expect(buttons()[0]).toBe(end)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(input.value).toBe('Ann')
  await userEvent.click(buttons()[1]!)
  expect(document.activeElement).toBe(input)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}{Tab}')
  expect(commit.mock.calls).toEqual([['']])
})

test('TXFP8: тип, раскладка и видимая строка совпадают с FormData', async () => {
  const types = await render(<InputTypes />)
  const inputs = Array.from(types.container.querySelectorAll('input'))
  expect(inputs.map(i => i.type)).toEqual([
    'text',
    'email',
    'url',
    'tel',
    'text',
    'password',
  ])
  expect(inputs[4]!.inputMode).toBe('numeric')
  expect(inputs[4]!.value).toBe('01234')
  expect(inputs[5]!.getAttribute('autocomplete')).toBe('new-password')
  await userEvent.fill(inputs[3]!, 'abc')
  expect(inputs[3]!.validity.valid).toBe(true)
  await types.unmount()
  const change = vi.fn()
  const view = await render(
    <form>
      <TextField
        label="Email"
        name="email"
        type="email"
        value="  a@b "
        onValueChange={change}
        showCount
      />
    </form>,
  )
  const form = view.container.querySelector('form')!
  expect(new FormData(form).get('email')).toBe('a@b')
  expect(form.textContent).toBe('Email3')
  expect(change).not.toHaveBeenCalled()
})

test('TXFP9: формат при Enter и выходе, исправление, откат', async () => {
  const commit = vi.fn()
  const view = await render(
    <>
      <TextField
        label="Email"
        type="email"
        defaultValue="a@b"
        onValueCommitted={commit}
      />
      <TextField label="URL" type="url" />
    </>,
  )
  const [email, url] = view.container.querySelectorAll('input')
  const issue = () => view.container.querySelector('[role=alert]')
  await userEvent.fill(email!, 'a@')
  expect(issue()).toBeNull()
  await userEvent.keyboard('{Enter}')
  expect(issue()?.textContent).toContain('name@example.com')
  await userEvent.fill(email!, 'bad')
  expect(issue()).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  expect(issue()).toBeNull()
  expect(email!.value).toBe('a@b')
  await userEvent.fill(email!, 'bad')
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(url)
  expect(issue()).toBeTruthy()
  await userEvent.fill(email!, 'test@example.org')
  expect(issue()).toBeNull()
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}{Tab}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('test@example.org')
  await userEvent.fill(url!, 'example.org')
  await userEvent.keyboard('{Enter}')
  expect(issue()?.textContent).toContain('https://example.com')
  await userEvent.fill(url!, 'https://example.org')
  expect(issue()).toBeNull()
})

test('TXFP10: минимальная длина внешней строки и фокус первой ошибки', async () => {
  const view = await render(
    <form>
      <TextField label="Name" defaultValue="A" minLength={3} />
      <TextField label="Email" type="email" required />
      <button type="submit">Save</button>
    </form>,
  )
  const form = view.container.querySelector('form')!
  const [name, email] = form.querySelectorAll('input')
  const submit = vi.fn((event: Event) => event.preventDefault())
  form.addEventListener('submit', submit)
  expect(form.querySelector('[role=alert]')).toBeNull()
  await userEvent.click(form.querySelector('button')!)
  expect(form.querySelectorAll('[role=alert]')).toHaveLength(2)
  expect(document.activeElement).toBe(name)
  expect(submit).not.toHaveBeenCalled()
  await userEvent.fill(name!, 'AB')
  expect(name!.validity.valid).toBe(false)
  await userEvent.clear(name!)
  expect(name!.validity.valid).toBe(true)
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(email)
  await userEvent.fill(email!, 'a@b')
  expect(form.querySelector('[role=alert]')).toBeNull()
  await userEvent.keyboard('{Enter}')
  expect(submit).toHaveBeenCalledTimes(1)
})

test('TXFP11: ошибка при потере фокуса не сдвигает кнопку до отправки', async () => {
  const view = await render(<Form />)
  const form = view.container.querySelector('form')!
  const [name, email] = form.querySelectorAll('input')
  await userEvent.clear(name!)
  await userEvent.fill(email!, 'invalid')
  await userEvent.click(form.querySelector('button[type=submit]')!)
  expect(form.querySelectorAll('[role=alert]')).toHaveLength(2)
  expect(document.activeElement).toBe(name)
})

test('TXFP12: полное значение при наведении и Tab, скрытие при расширении и правке', async () => {
  const view = await render(
    <UiCanvas>
      <div style={{ width: 160 }}>
        <button>Start</button>
        <TextField
          label="Name"
          defaultValue="Marina Alexandra Montgomery-Wellington"
          clearable
        />
      </div>
    </UiCanvas>,
  )
  const input = view.container.querySelector('input')!
  const start = view.container.querySelector('button')!
  const box = start.parentElement!
  const tooltip = () =>
    document.querySelector('[data-tooltip-popup]')?.textContent
  await userEvent.hover(input)
  await expect.poll(tooltip).toBe(input.value)
  box.style.width = '600px'
  await expect.poll(tooltip).toBeUndefined()
  await userEvent.unhover(input)
  box.style.width = '160px'
  start.focus()
  await userEvent.keyboard('{Tab}')
  await expect.poll(tooltip).toBe(input.value)
  await userEvent.keyboard('{End}x')
  expect(document.activeElement).toBe(input)
  await expect.poll(tooltip).toBeUndefined()
  expect(input.selectionStart).toBe(input.value.length)
  start.focus()
  await userEvent.hover(input)
  await expect.poll(tooltip).toBe(input.value)
  await userEvent.click(input, { position: { x: 40, y: 12 } })
  expect(input.selectionStart).toBeGreaterThan(0)
  expect(input.selectionStart).toBeLessThan(input.value.length)
  await expect.poll(tooltip).toBeUndefined()
})

test('TXFP13: короткий текст и пароль не раскрываются в подсказке', async () => {
  const view = await render(
    <UiCanvas>
      <div style={{ width: 150 }}>
        <button>Start</button>
        <TextField label="Name" defaultValue="Anna" />
        <TextField
          label="Password"
          type="password"
          defaultValue="not-a-real-password-longer-than-the-input"
        />
      </div>
    </UiCanvas>,
  )
  const inputs = view.container.querySelectorAll('input')
  expect(inputs[1]!.scrollWidth).toBeGreaterThan(inputs[1]!.clientWidth)
  view.container.querySelector('button')!.focus()
  for (const input of inputs) {
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(input)
    await userEvent.hover(input)
    await new Promise(resolve => setTimeout(resolve, 350))
    expect(document.querySelector('[data-tooltip-popup]')).toBeNull()
    await userEvent.unhover(input)
  }
})

test('TXFP14: родитель преобразует ввод до подтверждения', async () => {
  const commit = vi.fn()
  function Editor() {
    const [value, setValue] = useState('ANN')
    return (
      <TextField
        label="Name"
        value={value}
        onValueChange={next => setValue(next.toUpperCase())}
        onValueCommitted={commit}
      />
    )
  }
  const view = await render(<Editor />)
  const input = view.container.querySelector('input')!
  await userEvent.fill(input, 'sam')
  await userEvent.keyboard('{Escape}')
  expect(input.value).toBe('ANN')
  await userEvent.fill(input, 'alex')
  await userEvent.keyboard('{Enter}{Tab}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('ALEX')
})
test('TXFP15: сброс формы восстанавливает только неуправляемую строку без событий', async () => {
  const change = vi.fn()
  const commit = vi.fn()
  const view = await render(
    <form>
      <TextField
        label="Name"
        defaultValue="Anna"
        required
        onValueChange={change}
        onValueCommitted={commit}
      />
      <TextField label="City" value="Paris" />
    </form>,
  )
  const form = view.container.querySelector('form')!
  const [input, city] = form.querySelectorAll('input')
  await userEvent.clear(input!)
  form.requestSubmit()
  await expect.poll(() => form.querySelector('[role=alert]')).toBeTruthy()
  form.addEventListener('reset', e => e.preventDefault(), { once: true })
  form.reset()
  await Promise.resolve()
  expect(input!.value).toBe('')
  change.mockClear()
  form.reset()
  expect(input!.value).toBe('Anna')
  expect(city!.value).toBe('Paris')
  await expect.poll(() => form.querySelector('[role=alert]')).toBeNull()
  await userEvent.keyboard('{Escape}{Tab}')
  expect(change).not.toHaveBeenCalled()
  expect(commit).not.toHaveBeenCalled()
})
test('TXFP16: при смене типа сообщение о неверном формате исчезает', async () => {
  const field = (type: 'email' | 'text' | 'url') => (
    <TextField label="Contact" type={type} defaultValue="abc" />
  )
  const view = await render(field('email'))
  const input = view.container.querySelector('input')!
  input.focus()
  await userEvent.keyboard('{Enter}')
  expect(view.container.querySelector('[role=alert]')).toBeTruthy()
  await view.rerender(field('text'))
  expect(input.validity.valid).toBe(true)
  expect(view.container.querySelector('[role=alert]')).toBeNull()
  await view.rerender(field('url'))
  await userEvent.keyboard('{Enter}')
  expect(view.container.querySelector('[role=alert]')?.textContent).toContain(
    'https://',
  )
})
test('TXFP17: checkValidity оставляет фокус на текущем элементе', async () => {
  const view = await render(
    <form>
      <button type="button">Check</button>
      <TextField label="Name" required />
    </form>,
  )
  const form = view.container.querySelector('form')!
  const button = form.querySelector('button')!
  button.focus()
  expect(form.checkValidity()).toBe(false)
  expect(document.activeElement).toBe(button)
  expect(form.querySelector('input')!.checkValidity()).toBe(false)
  expect(document.activeElement).toBe(button)
  form.requestSubmit()
  expect(document.activeElement).toBe(form.querySelector('input'))
})

test('TXFP18: сброс с первого клика при ошибке формата', async () => {
  const view = await render(<Form />)
  const form = view.container.querySelector('form')!
  const [name, email] = form.querySelectorAll('input')
  const initial = name!.value
  await userEvent.fill(name!, 'Ann')
  await userEvent.fill(email!, 'invalid')
  await userEvent.click(form.querySelector('button[type=reset]')!)
  await expect.poll(() => email!.value).toBe('name@example.com')
  expect(name!.value).toBe(initial)
  expect(form.querySelector('[role=alert]')).toBeNull()
})

test('TXF1: публичный TextField передаёт ref нативному полю и поддерживает SSR', async () => {
  const ref = createRef<HTMLInputElement>()
  const props: TextFieldProps = {
    label: 'Profile',
    lang: 'ru',
    defaultValue: 'Ann',
    clearable: true,
  }
  expect(renderToString(<TextField {...props} />)).toContain('Очистить поле')
  const view = await render(<TextField {...props} ref={ref} />)
  expect(ref.current).toBe(view.container.querySelector('input'))
  ref.current!.focus()
  expect(document.activeElement).toBe(ref.current)
  await view.unmount()
  expect(ref.current).toBeNull()
})

test('TXF2: язык поля имеет приоритет над языком родителя', async () => {
  const view = await render(
    <div lang="ru-RU">
      <TextField label="Имя" clearable defaultValue="Anna" />
      <TextField label="Name" lang="en" clearable defaultValue="Anna" />
    </div>,
  )
  const [first, second] = view.container.querySelectorAll('button')
  expect(first!.getAttribute('aria-label')).toBe('Очистить поле')
  expect(second!.getAttribute('aria-label')).toBe('Clear field')
  view.container.querySelector('div')!.lang = 'en'
  await expect.poll(() => first!.getAttribute('aria-label')).toBe('Clear field')
})
test('TXF3: внешняя ошибка блокирует подтверждение и отправку до исправления', async () => {
  const commit = vi.fn()
  const submit = vi.fn()
  function Profile() {
    const [value, setValue] = useState('Anna')
    return (
      <form
        onSubmit={event => {
          event.preventDefault()
          submit()
        }}
      >
        <TextField
          label="Name"
          value={value}
          onValueChange={setValue}
          onValueCommitted={commit}
          error={value.includes('@') ? 'Remove @' : undefined}
          start="@"
          end={<button type="button">Action</button>}
          clearable
        />
        <button type="submit">Save</button>
      </form>
    )
  }
  const view = await render(<Profile />)
  const input = view.container.querySelector('input')!
  await userEvent.fill(input, '@Ann')
  await userEvent.keyboard('{Enter}{Tab}')
  expect(document.activeElement?.textContent).toBe('Action')
  expect(commit).not.toHaveBeenCalled()
  expect(submit).not.toHaveBeenCalled()
  await userEvent.fill(input, 'Ann')
  await userEvent.keyboard('{Enter}{Tab}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('Ann')
  expect(submit).toHaveBeenCalledTimes(1)
})
