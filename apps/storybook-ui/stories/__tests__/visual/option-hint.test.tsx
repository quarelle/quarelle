import { composeKeys } from '../composition'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Combobox, ListBox, Select } from '@quarelle/ui'
import { UiCanvas } from '../../../../../examples/storybook/shared/__mocks__/UiCanvas'

const name =
  'Distribution centre near the northern railway terminal and international airport'
const options = ['York', name, 'Bath'].map((label, value) => ({
  label,
  value,
}))
const popup = () => document.querySelector('[data-tooltip-popup]')?.textContent
const list = () => document.querySelector<HTMLElement>('[role=listbox]')
const rows = () => document.querySelectorAll<HTMLElement>('[role=option]')
async function open(kind: 'ListBox' | 'Select' | 'Combobox') {
  const props = {
    getOptionContent: () => ({ end: 'UK' }),
    label: 'Location',
    options,
    value: 0,
    onValueChange: () => {},
  }
  const view = await render(
    <UiCanvas>
      <div style={{ width: 204 }}>
        {kind === 'ListBox' ? (
          <ListBox {...props} />
        ) : kind === 'Select' ? (
          <Select {...props} />
        ) : (
          <Combobox {...props} />
        )}
      </div>
    </UiCanvas>,
  )
  if (kind === 'ListBox') await userEvent.tab()
  else
    await userEvent.click(
      view.container.querySelector<HTMLElement>(
        kind === 'Select' ? 'button' : '[role=combobox]',
      )!,
    )
  await expect.poll(list).not.toBeNull()
  const owner =
    kind === 'Combobox'
      ? view.container.querySelector<HTMLInputElement>('[role=combobox]')!
      : list()!
  await expect.poll(() => document.activeElement === owner).toBe(true)
  return owner
}
for (const kind of ['ListBox', 'Select', 'Combobox'] as const) {
  test(
    'OLH1: ' + kind + ' exposes only clipped names before selection',
    async () => {
      const owner = await open(kind)
      const label = rows()[1]!.querySelector<HTMLElement>(
        '[data-option-label]',
      )!
      await userEvent.hover(label)
      await expect.poll(popup).toBe(name)
      await userEvent.hover(rows()[0]!)
      await expect.poll(popup).toBeUndefined()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(popup).toBe(name)
      expect(document.activeElement).toBe(owner)
      expect(rows()[0]!.getAttribute('aria-selected')).toBe('true')
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(popup).toBeUndefined()
      expect(rows()[2]!.id).toBe(owner.getAttribute('aria-activedescendant'))
    },
  )
  if (kind !== 'ListBox')
    test('OLH2: ' + kind + ' dismisses the hint before closing', async () => {
      const owner = await open(kind)
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(popup).toBe(name)
      if (kind === 'Combobox') {
        composeKeys(owner, 'Escape')
        expect(popup()).toBe(name)
        expect(document.activeElement).toBe(owner)
        expect(list()).not.toBeNull()
      }
      await userEvent.keyboard('{Escape}')
      await expect.poll(popup).toBeUndefined()
      expect(document.activeElement).toBe(owner)
      expect(list()).not.toBeNull()
      await userEvent.keyboard('{Escape}')
      await expect.poll(list).toBeNull()
    })
}
test('OLH4: dismissing a hovered name preserves an open Select', async () => {
  const owner = await open('Select')
  await userEvent.hover(
    rows()[1]!.querySelector<HTMLElement>('[data-option-label]')!,
  )
  await expect.poll(popup).toBe(name)
  await userEvent.keyboard('{Escape}')
  await expect.poll(popup).toBeUndefined()
  expect(document.activeElement).toBe(owner)
  await userEvent.keyboard('{Escape}')
  await expect.poll(list).toBeNull()
})
test('OLH5: Escape preserves the search text when dismissing a Combobox hint', async () => {
  const owner = (await open('Combobox')) as HTMLInputElement
  await userEvent.fill(owner, 'centre')
  await userEvent.keyboard('{ArrowDown}')
  await expect.poll(popup).toBe(name)
  await userEvent.keyboard('{Escape}')
  await expect.poll(popup).toBeUndefined()
  expect(owner.value).toBe('centre')
  expect(list()).not.toBeNull()
  expect(list()!.querySelector('mark')?.textContent).toBe('centre')
})
test('OLH3: virtual rows keep their height and release the hint on resize and scroll', async () => {
  const base = 'Distribution centre near the railway terminal'
  const values = Array.from({ length: 1000 }, (_, value) => ({
    value,
    label: base + ' ' + value,
  }))
  const view = await render(
    <UiCanvas>
      <div data-width="" style={{ width: 190 }}>
        <ListBox
          label="Warehouses"
          value={0}
          options={values}
          virtualized
          onValueChange={() => {}}
        />
      </div>
    </UiCanvas>,
  )
  const host = view.container.querySelector<HTMLElement>('[data-width]')!
  await userEvent.tab()
  await userEvent.keyboard('{End}')
  await expect.poll(popup).toBe(base + ' 999')
  expect(rows().length).toBeLessThan(100)
  expect(rows()[0]!.offsetHeight).toBe(rows()[rows().length - 1]!.offsetHeight)
  host.style.width = '620px'
  await expect.poll(popup).toBeUndefined()
  host.style.width = '190px'
  await userEvent.keyboard('{Home}')
  await expect.poll(popup).toBe(base + ' 0')
  list()!.scrollTop = 1500
  await expect.poll(popup).toBeUndefined()
})
