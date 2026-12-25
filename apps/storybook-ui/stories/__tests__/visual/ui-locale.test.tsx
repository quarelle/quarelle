import { expect, test, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  UiLocaleProvider,
  Tag,
  TextField,
  NumberField,
  DateTimeField,
  Select,
  TimeField,
  Bubble,
  Combobox,
  ListBox,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

test('Removing a language override restores live HTML inheritance', async () => {
  const sample = (lang?: 'en') => (
    <div lang="ru">
      <UiLocaleProvider lang={lang}>
        <Select
          searchable
          label="Format"
          value={null}
          options={[]}
          onValueChange={vi.fn()}
        />
      </UiLocaleProvider>
    </div>
  )
  const view = await render(sample('en'))
  const host = view.container.firstElementChild!
  const trigger = host.querySelector<HTMLButtonElement>(
    'button[aria-haspopup]',
  )!
  await userEvent.click(trigger)
  const search = () =>
    document.querySelector<HTMLInputElement>('input[type=search]')
  await expect.poll(() => search()?.placeholder).toBe('Search')
  const input = search()!
  const original = trigger.textContent
  await view.rerender(sample())
  await expect.poll(() => trigger.textContent).toContain('Выберите')
  await expect.poll(() => search()?.placeholder).toBe('Поиск')
  host.setAttribute('lang', 'en')
  await expect.poll(() => trigger.textContent).toBe(original)
  await expect.poll(() => search()?.placeholder).toBe('Search')
  expect(search()).toBe(input)
  await userEvent.keyboard('{Escape}')
})

const named = (name: string) =>
  document.querySelector<HTMLElement>('[aria-label="' + name + '"]')

test('UIL1: nested messages override individual keys and explicit labels win', async () => {
  const choice = vi.fn()
  await render(
    <UiLocaleProvider
      lang="ru"
      messages={{
        clearField: 'Стереть',
        remove: ({ label }) => label + ' — убрать',
        hours: 'Час',
        increase: 'Больше',
      }}
    >
      <UiLocaleProvider messages={{ increase: 'Добавить' }}>
        <Tag onRemove={choice}>A</Tag>
        <Tag onRemove={choice} removeLabel="Убрать">
          B
        </Tag>
        <TextField label="Имя" clearable defaultValue="Alex" />
        <NumberField label="Количество" defaultValue={2} />
        <TimeField
          label="Время"
          value="14:30"
          labels={{ hours: 'Часы встречи' }}
          onValueChange={choice}
        />
      </UiLocaleProvider>
    </UiLocaleProvider>,
  )
  for (const name of [
    'Стереть',
    'A — убрать',
    'Убрать B',
    'Добавить',
    'Уменьшить',
    'Часы встречи',
  ])
    expect(named(name), name).not.toBeNull()
  await userEvent.click(named('A — убрать')!)
  expect(choice).toHaveBeenCalledOnce()
})

test('UIL2: changing the nearest HTML language updates an open portal and its owner', async () => {
  const v = await render(
    <div lang="en">
      <div lang="ru-RU">
        <Tag onRemove={vi.fn()}>CSV</Tag>
        <Select
          searchable
          label="Формат"
          value={null}
          options={[]}
          loadingState="idle"
          onValueChange={vi.fn()}
        />
        <Combobox
          label="Поиск"
          value={null}
          options={[]}
          onValueChange={vi.fn()}
        />
        <ListBox
          label="Список"
          options={[]}
          value={null}
          loadingState="idle"
          onValueChange={vi.fn()}
        />
      </div>
    </div>,
  )
  const host = v.container.firstElementChild!.firstElementChild!
  expect(named('Удалить CSV')).not.toBeNull()
  expect(host.textContent).toContain('Выберите')
  const trigger = host.querySelector<HTMLButtonElement>(
    'button[aria-haspopup="dialog"]',
  )!
  await userEvent.click(trigger)
  const search = () =>
    document.querySelector<HTMLInputElement>('input[type=search]')
  await expect.poll(() => search()?.placeholder).toBe('Поиск')
  const input = search()!
  await userEvent.fill(input, 'csv')
  host.removeAttribute('lang')
  await expect.poll(() => named('Remove CSV')).not.toBeNull()
  await expect.poll(() => search()?.placeholder).toBe('Search')
  expect(document.activeElement).toBe(input)
  expect(input.value).toBe('csv')
  await userEvent.keyboard('{Escape}')
})

test('date region overrides do not change the command language', async () => {
  const view = await render(
    <div lang="en">
      <TimeField
        locale="ru-RU"
        label="Time"
        value="14:30"
        onValueChange={vi.fn()}
      />
    </div>,
  )
  expect(named('Hours')?.textContent).toBe('14')
  await view.rerender(
    <UiLocaleProvider lang="ru" locale="en-US" dateLocale="en-GB">
      <TimeField label="Time" value="14:30" onValueChange={vi.fn()} />
      <Bubble compact>{1300}</Bubble>
    </UiLocaleProvider>,
  )
  expect(named('Часы')?.textContent).toBe('14')
  expect(view.container.textContent).toContain('1.3K')
})

test('UIL3: changing language preserves focus, values and separate regional formats', async () => {
  const change = vi.fn()
  const form = (lang: string) => (
    <UiLocaleProvider lang={lang} locale="en-US">
      <DateTimeField
        label="Meeting"
        value="2026-03-12T14:30"
        onValueChange={change}
      />
      <NumberField label="Count" lang="en" defaultValue={12} />
      <Bubble compact>{1300}</Bubble>
    </UiLocaleProvider>
  )
  const v = await render(form('ru'))
  expect(named('Выбрать дату и время')).not.toBeNull()
  expect(named('Increase')).not.toBeNull()
  expect(v.container.textContent).toContain('1.3K')
  const month = named('Месяц')!
  expect(month).toBe(v.container.querySelector('[data-segment]'))
  expect(named('Часы')?.textContent).toBe('02')
  await userEvent.click(named('Выбрать дату и время')!)
  const firstDay = () =>
    document.querySelector('[role=dialog] th')?.getAttribute('aria-label')
  // en-US governs dates, ru governs commands (ADR 0450).
  await expect.poll(firstDay).toMatch(/^Sunday$/i)
  expect(named('Следующий месяц')).not.toBeNull()
  await userEvent.keyboard('{Escape}')
  month.focus()
  await v.rerender(form('en'))
  expect(document.activeElement).toBe(month)
  expect(named('Month')).toBe(month)
  expect(named('Hours')?.textContent).toBe('02')
  expect(change).not.toHaveBeenCalled()
})
