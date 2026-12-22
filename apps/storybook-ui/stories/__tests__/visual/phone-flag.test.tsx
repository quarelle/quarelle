import { expect, test, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { renderToString } from 'react-dom/server'
import { PhoneField } from '@quarelle/ui'
import { countryFlagLoader } from '../../../../../libs/ui/field/src/phone/countryFlagLoader'

vi.mock('../../../../../libs/ui/field/src/phone/countryFlagLoader', () => ({
  countryFlagLoader: vi.fn(),
}))

test('PHF12: a late or failed flag cannot replace the current country', async () => {
  let finish!: (src: string) => void
  const pending = new Promise<string>(resolve => {
    finish = resolve
  })
  const british = vi.fn(() => pending)
  const japanese = vi.fn(async () => {
    throw new Error('offline')
  })
  const src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E'
  const french = async () => src
  vi.mocked(countryFlagLoader).mockImplementation(iso => {
    if (iso === 'GB') return british
    if (iso === 'FR') return french
    if (iso === 'JP') return japanese
  })
  const field = (country: string) => (
    <PhoneField label="Phone" lang="en" value="" country={country} />
  )
  expect(renderToString(field('GB'))).not.toContain('<img')
  expect(british).not.toHaveBeenCalled()
  const view = await render(field('GB'))
  const trigger = () => view.container.querySelector('button[aria-haspopup]')!
  const image = () => trigger().querySelector('img')?.getAttribute('src')
  expect(british).toHaveBeenCalled()
  expect(getComputedStyle(trigger().querySelector('svg')!).boxShadow).toBe(
    'none',
  )
  await view.rerender(field('FR'))
  await expect.poll(image).toBe(src)
  finish(src + '#old')
  await pending
  await new Promise(requestAnimationFrame)
  expect(image()).toBe(src)
  await view.rerender(field('JP'))
  expect(japanese).toHaveBeenCalled()
  expect(image()).toBeUndefined()
  expect(trigger().querySelector('svg')).not.toBeNull()
  expect(trigger().getAttribute('aria-label')).toContain('Japan')
})
