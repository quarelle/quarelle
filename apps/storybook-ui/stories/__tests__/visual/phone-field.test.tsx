import { composeKeys } from '../composition'
import { pasteText } from '../pasteText'
import { afterEach, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { cleanup, render } from 'vitest-browser-react'
import { createRef, useState } from 'react'
import { renderToString } from 'react-dom/server'
import { composeStories } from '@storybook/react-vite'
import * as stories from '../../UI.PhoneField.stories'
import { PhoneField, type PhoneFieldProps } from '@quarelle/ui'
import { countryFlagLoader } from '../../../../../libs/ui/field/src/phone/countryFlagLoader'
import {
  confirmed,
  displayPhone,
  draft,
  normalize,
  regions,
} from '../../../../../libs/ui/field/src/phone/phoneAdapter'

afterEach(cleanup)

test('flag lookup is case insensitive and ignores unknown or malformed codes', async () => {
  expect(countryFlagLoader('gb')).toBe(countryFlagLoader('GB'))
  expect(await countryFlagLoader('GB')?.()).toMatch(/^data:image\/svg\+xml/)
  for (const code of [undefined, '', 'ZZ', 'gbr', '../gb', 'gb.svg'])
    expect(countryFlagLoader(code)).toBeUndefined()
  const missing = regions('en')
    .map(region => region.iso)
    .filter(iso => !countryFlagLoader(iso))
  expect(missing).toEqual([])
  for (const iso of ['AC', 'TA'])
    expect(await countryFlagLoader(iso)?.()).toMatch(/^data:image\/svg\+xml/)
  const view = await render(
    <PhoneField label="Phone" lang="en" defaultCountry="AC" />,
  )
  expect(trigger().getAttribute('aria-label')).toContain('+247')
  await vi.waitFor(() =>
    expect(trigger().querySelector('img')?.naturalWidth).toBeGreaterThan(0),
  )
  expect(getComputedStyle(trigger().querySelector('img')!).aspectRatio).toBe(
    '3 / 2',
  )
  await view.unmount()
})

test('PhoneField uses a light thumbnail border on dark surfaces', async () => {
  await render(
    <div className="qrl-theme dark">
      <PhoneField label="Phone" defaultCountry="DE" />
    </div>,
  )
  await expect
    .poll(() => {
      const img = trigger().querySelector('img')
      return img && getComputedStyle(img).boxShadow
    })
    .toBe('rgba(255, 255, 255, 0.2) 0px 0px 0px 1px')
})

test('PHF10: stop live validation after correction and after a successful commit', async () => {
  const { container } = await render(<PhoneField label="Phone" required />)
  const input = tel()
  const replace = async (text: string) => {
    input.focus()
    input.select()
    await userEvent.keyboard(text)
  }
  await replace('+12')
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  await userEvent.keyboard('{Enter}')
  await replace('+120')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  const id = container.querySelector('[role=alert]')!.id
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(id)
  await replace('+12025550123')
  expect(container.querySelector('[role=alert]')).toBeNull()
  expect(input.hasAttribute('aria-describedby')).toBe(false)
  await replace('+12')
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  await replace('+12025550123')
  await userEvent.keyboard('{Enter}')
  await replace('+12')
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  expect(input.checkValidity()).toBe(false)
  await expect.poll(() => input.getAttribute('aria-invalid')).toBe('true')
})
const props = {
  lang: 'en',
  label: 'Phone',
  defaultCountry: 'GB',
  defaultValue: '02079460958',
}
const tel = () => document.querySelector<HTMLInputElement>('input[type=tel]')!
const trigger = () =>
  document.querySelector<HTMLButtonElement>('button[aria-haspopup]')!
async function openCountries() {
  await userEvent.click(trigger())
  await expect.poll(() => trigger().getAttribute('aria-expanded')).toBe('true')
  await expect
    .poll(() => document.activeElement?.matches('[data-popup-surface] input'))
    .toBe(true)
  await expect
    .poll(() => document.querySelector('[role=listbox] [role=option]'))
    .not.toBeNull()
}
test('PHF1: форматирование оставляет все цифры и значимый ноль', () => {
  for (const raw of ['+', '+1', '+44207946095888', '02079460958', '020'])
    expect(normalize(displayPhone(draft(raw, 'GB')))).toBe(raw)
  expect(confirmed(draft('0212345678', 'IT'))).toBe('+390212345678')
  expect(draft('+1').country).toBe('US')
  expect(draft('+1', 'CA').country).toBe('US')
  expect(confirmed(draft('02079460958'))).toBeUndefined()
})
test('PHF2: поиск по коду, имени и ISO, смена страны и отмена', async () => {
  const commit = vi.fn()
  await render(<PhoneField {...props} onValueCommitted={commit} />)
  await userEvent.fill(tel(), '02079460957')
  await openCountries()
  const search = document.querySelector<HTMLInputElement>('input[placeholder]')!
  const list = document.querySelector<HTMLElement>('[role=listbox]')!
  const row = list.querySelector<HTMLElement>('[role=option]')!
  expect(list.clientHeight).toBeGreaterThan(0)
  expect(list.clientHeight).toBeLessThanOrEqual(5 * row.offsetHeight)
  expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
  const top = search.offsetTop
  const fades = (above: boolean, below: boolean) =>
    vi.waitFor(() => {
      expect(list.hasAttribute('data-fade-top')).toBe(above)
      expect(list.hasAttribute('data-fade-bottom')).toBe(below)
    })
  list.scrollTop = 0
  await fades(false, true)
  list.scrollTop = list.scrollHeight / 2
  await fades(true, true)
  expect(getComputedStyle(list).maskImage).not.toBe('none')
  list.scrollTop = list.scrollHeight
  await fades(true, false)
  expect(search.offsetTop).toBe(top)
  expect(list.parentElement?.scrollTop).toBe(0)
  list.scrollTop = 0
  await userEvent.fill(search, 'AC')
  await fades(false, false)
  await vi.waitFor(() =>
    expect(
      list.querySelector<HTMLImageElement>('[data-popup-item-icon] img')
        ?.naturalWidth,
    ).toBeGreaterThan(0),
  )
  await userEvent.fill(search, '+1')
  expect(document.querySelectorAll('[role=option]').length).toBeGreaterThan(1)
  await userEvent.fill(search, 'Italy')
  expect(document.querySelector('[role=option]')?.textContent).toContain(
    'Italy',
  )
  await vi.waitFor(() =>
    expect(list.querySelector('img')?.naturalWidth).toBeGreaterThan(0),
  )
  const flag = list.querySelector<HTMLImageElement>(
    '[data-popup-item-icon] img',
  )!
  expect(flag.src).toMatch(/^data:image\/svg\+xml/)
  expect(flag.alt).toBe('')
  expect(getComputedStyle(flag).borderRadius).toBe('1px')
  expect(getComputedStyle(flag).boxShadow).toBe(
    'rgba(0, 0, 0, 0.13) 0px 0px 0px 1px',
  )
  await userEvent.fill(search, 'IT')
  await vi.waitFor(() => {
    const active = document.getElementById(
      search.getAttribute('aria-activedescendant') ?? '',
    )
    expect(active?.textContent).toContain('Italy')
    expect(list.querySelectorAll('[role=option]')).toHaveLength(1)
  })
  await userEvent.keyboard('{Enter}')
  await vi.waitFor(() => expect(trigger().ariaLabel).toContain('Italy'))
  await vi.waitFor(() =>
    expect(trigger().querySelector('img')?.src).toBe(flag.src),
  )
  const selectedFlag = trigger().querySelector('img')!
  expect(getComputedStyle(selectedFlag).borderRadius).toBe('1px')
  expect(getComputedStyle(selectedFlag).boxShadow).toBe(
    'rgba(0, 0, 0, 0.13) 0px 0px 0px 1px',
  )
  const before = selectedFlag.getBoundingClientRect()
  trigger().style.setProperty('--qrl-comp-phone-flag-border-color', 'red')
  expect(getComputedStyle(selectedFlag).boxShadow).toBe(
    'rgb(255, 0, 0) 0px 0px 0px 1px',
  )
  expect(selectedFlag.getBoundingClientRect().width).toBe(before.width)
  trigger().style.removeProperty('--qrl-comp-phone-flag-border-color')
  trigger().style.setProperty('--qrl-comp-phone-flag-radius', '0px')
  expect(getComputedStyle(selectedFlag).borderRadius).toBe('0px')
  trigger().style.removeProperty('--qrl-comp-phone-flag-radius')
  expect(normalize(tel().value)).toBe('+3902079460957')
  expect(commit).not.toHaveBeenCalled()
  await expect.poll(() => list.isConnected).toBe(false)
  await openCountries()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => trigger().getAttribute('aria-expanded')).toBe('false')
  expect(trigger().ariaLabel).toContain('Italy')
  tel().focus()
  await userEvent.keyboard('{Escape}')
  expect(trigger().ariaLabel).toContain('+44')
  expect(normalize(tel().value)).toBe('+442079460958')
})
test('PHF3: международная вставка целиком, отказ и удаление у разделителя', async () => {
  await render(<PhoneField {...props} />)
  tel().focus()
  pasteText(tel(), '+1 (202) 555-0123')
  await vi.waitFor(() => expect(normalize(tel().value)).toBe('+12025550123'))
  expect(trigger().ariaLabel).toContain('United States')
  expect(trigger().closest('[data-field-frame]')?.textContent).not.toContain(
    '+1',
  )
  for (const invalid of [
    '+1 202 555 0123 ext 4',
    '+44 20 7946 0958\n+12025550123',
    '+1234567890123456',
  ]) {
    pasteText(tel(), invalid)
    await vi.waitFor(() =>
      expect(document.querySelector('[role=alert]')).toBeTruthy(),
    )
    expect(normalize(tel().value)).toBe('+12025550123')
  }
  const pos = tel().value.indexOf('555')
  tel().setSelectionRange(pos, pos)
  await userEvent.keyboard('{Backspace}')
  expect(normalize(tel().value)).toBe('+1205550123')
  await userEvent.keyboard('2')
  expect(normalize(tel().value)).toBe('+12025550123')
})
test('PHF4: подтверждение один раз, очистка и внешний номер', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  function Editor({ replacement }: { replacement?: string }) {
    const [value, setValue] = useState(props.defaultValue)
    return (
      <PhoneField
        {...props}
        value={replacement ?? value}
        onValueChange={(raw, country) => {
          setValue(raw)
          change(raw, country)
        }}
        onValueCommitted={commit}
      />
    )
  }
  const view = await render(<Editor />)
  await userEvent.fill(tel(), '02079460957')
  expect(change).toHaveBeenLastCalledWith('02079460957', 'GB')
  const before = tel().value
  const calls = change.mock.calls.length
  tel().setSelectionRange(4, 4)
  composeKeys(tel(), 'Backspace', 'Delete', 'Enter', 'Escape')
  expect(tel().value).toBe(before)
  expect(change).toHaveBeenCalledTimes(calls)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}{Tab}{Tab}')
  expect(commit.mock.calls).toEqual([['+442079460957']])
  await userEvent.click(
    document.querySelector<HTMLButtonElement>(
      'button[aria-label="Clear field"]',
    )!,
  )
  await userEvent.keyboard('{Enter}')
  expect(commit).toHaveBeenLastCalledWith('')
  change.mockClear()
  await view.rerender(<Editor replacement="+12025550123" />)
  expect(normalize(tel().value)).toBe('+12025550123')
  expect(change).not.toHaveBeenCalled()
})
test('PHF5: форма, сброс, блокировка и доступ к узкому полю', async () => {
  const form = (disabled = false, readOnly = false) => (
    <form style={{ width: 200 }}>
      <PhoneField
        {...props}
        required
        name="phone"
        disabled={disabled}
        readOnly={readOnly}
      />
    </form>
  )
  const view = await render(form())
  const node = tel().form!
  const clear = node.querySelector<HTMLButtonElement>(
    'button[aria-label="Clear field"]',
  )!
  const button = trigger()
  expect(button.offsetWidth).toBe(clear.offsetWidth)
  expect(button.offsetHeight).toBe(clear.offsetHeight)
  expect(button.textContent).toBe('')
  expect(button.ariaLabel).toContain('United Kingdom')
  expect(tel().value).toBe('+44 20 7946 0958')
  await vi.waitFor(() =>
    expect(button.querySelector('img')?.naturalWidth).toBeGreaterThan(0),
  )
  expect(tel().clientWidth).toBeGreaterThan(90)
  expect(node.scrollWidth).toBeLessThanOrEqual(200)
  expect(new FormData(node).getAll('phone')).toEqual(['+442079460958'])
  for (const bad of ['020', '']) {
    await userEvent.fill(tel(), bad)
    expect(node.checkValidity()).toBe(false)
    expect(new FormData(node).has('phone')).toBe(false)
  }
  node.reset()
  await vi.waitFor(() => expect(normalize(tel().value)).toBe('+442079460958'))
  await view.rerender(form(false, true))
  expect(tel().readOnly).toBe(true)
  expect(trigger().disabled).toBe(true)
  await view.rerender(form(true))
  expect(tel().disabled).toBe(true)
  expect(new FormData(node).has('phone')).toBe(false)
})

test('PHF6: код доступен для замены, удаления и восстановления вместе с флагом', async () => {
  const commit = vi.fn()
  await render(<PhoneField {...props} onValueCommitted={commit} />)
  const field = tel()
  field.focus()
  field.setSelectionRange(1, 3)
  await userEvent.keyboard('1')
  expect(normalize(field.value)).toBe('+12079460958')
  expect(trigger().ariaLabel).toContain('United States')
  field.setSelectionRange(0, 2)
  await userEvent.keyboard('{Backspace}')
  expect(normalize(field.value)).toBe('2079460958')
  expect(trigger().ariaLabel).toBe('Country')
  expect(field.selectionStart).toBe(0)
  await userEvent.keyboard('+44')
  expect(field.value).toBe('+44 20 7946 0958')
  expect(field.selectionStart).toBe(3)
  field.setSelectionRange(0, 3)
  pasteText(tel(), '+33')
  await vi.waitFor(() => expect(normalize(field.value)).toBe('+332079460958'))
  expect(trigger().ariaLabel).toContain('France')
  await userEvent.keyboard('{Escape}')
  await userEvent.keyboard(
    '{Home}{Shift>}{ArrowRight}{ArrowRight}{ArrowRight}{/Shift}+1',
  )
  expect(normalize(field.value)).toBe('+12079460958')
  await userEvent.keyboard('{Escape}')
  expect(field.value).toBe('+44 20 7946 0958')
  expect(trigger().ariaLabel).toContain('United Kingdom')
  expect(commit).not.toHaveBeenCalled()
})

test('PHF7: страна при наборе и удалении, без подстановки цифр в номер', async () => {
  for (const [raw, expected] of [
    ['+', undefined],
    ['+1', 'US'],
    ['+120', 'US'],
    ['+1942', 'CA'],
    ['+7', 'RU'],
    ['+7495', 'RU'],
    ['+44', 'GB'],
    ['+441534', 'JE'],
    ['+441481', 'GG'],
    ['+18005550123', undefined],
    ['+1888', undefined],
    ['+999', undefined],
    ['+1202', 'US'],
    ['+1416', 'CA'],
    ['+1242', 'BS'],
    ['+1800', undefined],
    ['+33', 'FR'],
    ['+77', 'KZ'],
  ] as const)
    expect(draft(raw, 'GB').country, raw).toBe(expected)
  expect(draft('+1', undefined, 'CA').country).toBe('CA')
  expect(draft('+1800', undefined, 'CA').country).toBe('CA')
  expect(draft('+1416', undefined, 'US').country).toBe('CA')
  expect(draft('+441534', undefined, 'GB').country).toBe('JE')
  expect(draft('+', undefined, 'GB').country).toBeUndefined()
  expect(draft('+4420', undefined, 'JE').country).toBe('GB')
  const change = vi.fn()
  await render(
    <form>
      <PhoneField {...props} name="phone" onValueChange={change} />
    </form>,
  )
  await userEvent.fill(tel(), '+')
  expect(trigger().ariaLabel).toBe('Country')
  await userEvent.keyboard('1202')
  expect(trigger().ariaLabel).toContain('United States')
  expect(change).toHaveBeenLastCalledWith('+1202', 'US')
  expect(normalize(tel().value)).toBe('+1202')
  expect(new FormData(tel().form!).has('phone')).toBe(false)
  await userEvent.keyboard('5550123')
  expect(new FormData(tel().form!).get('phone')).toBe('+12025550123')
  await userEvent.keyboard('{Backspace>7/}')
  expect(trigger().ariaLabel).toContain('United States')
  await userEvent.keyboard('{Backspace}')
  expect(trigger().ariaLabel).toContain('United States')
  await userEvent.keyboard('{Backspace}{Backspace}416')
  expect(trigger().ariaLabel).toContain('Canada')
  await userEvent.keyboard('{Backspace>4/}')
  expect(tel().value).toBe('+')
  expect(trigger().ariaLabel).toBe('Country')
  await openCountries()
  await userEvent.fill(
    document.querySelector<HTMLInputElement>('input[placeholder]')!,
    'CA',
  )
  await userEvent.keyboard('{Enter}')
  await vi.waitFor(() => expect(trigger().ariaLabel).toContain('Canada'))
  tel().focus()
  await userEvent.keyboard('{End}4165550123{Enter}')
  expect(trigger().ariaLabel).toContain('Canada')
  await userEvent.keyboard('{Backspace>10/}')
  expect(tel().value).toBe('+1')
  expect(trigger().ariaLabel).toContain('Canada')
  await userEvent.keyboard('{End}2')
  expect(trigger().ariaLabel).toContain('Canada')
  await userEvent.keyboard('02')
  expect(trigger().ariaLabel).toContain('United States')
})

test('PHF8: экспорт /ui, ref, серверная разметка и язык предка', async () => {
  const ref = createRef<HTMLInputElement>()
  const settings: PhoneFieldProps = {
    label: 'Телефон',
    defaultValue: '+14165550123',
    name: 'contact',
  }
  const html = renderToString(<PhoneField {...settings} lang="ru" />)
  expect(html).toContain('Канада')
  expect(html).toContain('type="tel"')
  const example = (lang: string) => (
    <div lang={lang}>
      <PhoneField {...settings} ref={ref} />
    </div>
  )
  const view = await render(example('ru-RU'))
  expect(ref.current).toBe(tel())
  await vi.waitFor(() => expect(trigger().ariaLabel).toContain('Канада'))
  await view.rerender(example('en'))
  await vi.waitFor(() => expect(trigger().ariaLabel).toContain('Canada'))
  expect(normalize(tel().value)).toBe(settings.defaultValue)
  await view.rerender(
    <form>
      <PhoneField {...settings} error="Already used" />
    </form>,
  )
  expect(tel().validationMessage).toBe('Already used')
  expect(new FormData(tel().form!).has('contact')).toBe(false)
})
test('PHF9: публичный пример выбора страны, клавиатура и подпись', async () => {
  const { PhoneFieldCountry } = composeStories(stories)
  await render(<PhoneFieldCountry />)
  expect(tel().labels?.length).toBe(1)
  expect(tel().getAttribute('aria-describedby')).toBeTruthy()
  trigger().focus()
  await userEvent.keyboard('{Enter}')
  const search = document.querySelector<HTMLInputElement>('input[placeholder]')!
  await userEvent.fill(search, 'GB')
  await userEvent.keyboard('{Enter}')
  await vi.waitFor(() => expect(tel().value).toBe('+44'))
  expect(trigger().ariaLabel).toContain('+44')
})

test('PVP2: one search gap for country matches and the empty state', async () => {
  await render(<PhoneField {...props} />)
  await openCountries()
  const search = document.querySelector<HTMLElement>(
    '[data-popup-surface] [data-search-field]',
  )!
  const list = document.querySelector<HTMLElement>('[role=listbox]')!
  const gap = (el: HTMLElement) =>
    el.offsetTop - search.offsetTop - search.offsetHeight
  await expect.poll(() => gap(list)).toBe(8)
  await userEvent.fill(search.querySelector('input')!, 'zzzzzzzz')
  await expect
    .poll(() => list.previousElementSibling?.textContent?.trim())
    .toBe('No matches')
  expect(gap(list.previousElementSibling as HTMLElement)).toBe(8)
})

test('PES2: country search keeps the same viewport and a single live region across result counts', async () => {
  await render(<PhoneField {...props} />)
  await openCountries()
  const popup = document.querySelector<HTMLElement>('[data-popup-surface]')!
  const search = popup.querySelector('input')!
  const height = popup.offsetHeight
  const total = popup.querySelectorAll('[role=option]').length
  const live = popup.querySelector('[role=status]')!
  for (const term of ['GB', 'zzzzzz', '']) {
    await userEvent.fill(search, term)
    await expect
      .poll(() => popup.querySelectorAll('[role=option]').length)
      .toBe(term === 'GB' ? 1 : term ? 0 : total)
    expect(popup.offsetHeight).toBe(height)
    expect(document.activeElement).toBe(search)
    expect(popup.querySelector('[role=status]')).toBe(live)
    expect(popup.querySelectorAll('[role=status]')).toHaveLength(1)
    expect(getComputedStyle(live).display).not.toBe('none')
    expect(!!live.querySelector('[data-stub][data-size=compact]')).toBe(
      term === 'zzzzzz',
    )
  }
  expect(popup.querySelectorAll('[role=option]').length).toBeGreaterThan(1)
})
