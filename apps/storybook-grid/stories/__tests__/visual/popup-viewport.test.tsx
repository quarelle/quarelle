import { useState, useRef } from 'react'
import { Button } from '@quarelle/ui'
import { SearchField } from '../../../../../libs/ui/field/src/search/SearchField'
import { PopupPanel } from '../../../../../libs/ui/popup/src/panel/PopupPanel'
import { PopupSearchResults } from '../../../../../libs/ui/popup/src/results/PopupSearchResults'
import { ThemePortal } from '../../../../../libs/ui/theme/src/portalContainer'
import { UiCanvas } from '../../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { Popover } from '@base-ui/react/popover'
import { PopupItem } from '../../../../../libs/ui/popup/src/items/PopupItem'
import { PopupSurface } from '../../../../../libs/ui/popup/src/surface/PopupSurface'
import { expect, test, onTestFinished } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

function SearchPanel() {
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <UiCanvas>
      <Popover.Root modal={false} open={open} onOpenChange={setOpen}>
        <Popover.Trigger render={<Button>Rooms</Button>} />
        <ThemePortal primitive={Popover.Portal}>
          <PopupSurface
            open={open}
            positioner={<Popover.Positioner align="start" side="bottom" />}
            popup={
              <Popover.Popup
                aria-label="Rooms"
                initialFocus={() => input.current ?? true}
              />
            }
          >
            <PopupPanel
              style={{ width: 260 }}
              footer={<Popover.Close render={<Button>Close</Button>} />}
            >
              <SearchField
                type="search"
                inputRef={input}
                aria-label="Search rooms"
              />
              <PopupSearchResults filtering={false}>
                {Array.from({ length: 24 }, (_, index) => (
                  <PopupItem
                    key={index}
                    label={'Room ' + (101 + index)}
                    render={<button type="button" />}
                  />
                ))}
              </PopupSearchResults>
            </PopupPanel>
          </PopupSurface>
        </ThemePortal>
      </Popover.Root>
    </UiCanvas>
  )
}

async function openPanel() {
  const width = window.innerWidth
  const height = window.innerHeight
  onTestFinished(() => page.viewport(width, height))
  await page.viewport(360, 220)
  const view = await render(<SearchPanel />)
  const trigger = view.container.querySelector('button')!
  await userEvent.click(trigger)
  const popup = document.querySelector<HTMLElement>('[data-popup-surface]')!
  const results = popup.querySelector<HTMLElement>(
    '[data-popup-search-results]',
  )!
  await expect.poll(() => results.clientHeight).toBeGreaterThan(32)
  await expect
    .poll(() => popup.getBoundingClientRect().bottom)
    .toBeLessThanOrEqual(220)
  return { trigger, popup, results }
}

test('PVP1: popup respects available height and recovers after resize', async () => {
  const { popup } = await openPanel()
  await expect.poll(() => popup.offsetHeight).toBeLessThanOrEqual(180)
  await page.viewport(360, 420)
  await expect.poll(() => popup.offsetHeight).toBeGreaterThan(180)
  popup.style.setProperty('--qrl-comp-popup-surface-max-height', '160px')
  expect(popup.offsetHeight).toBe(160)
})
// Высоты не хватает на одну строку даже при переносе поверхности сбоку от кнопки.
test('PVP3: results scroll first and the surface scrolls when even one row cannot fit', async () => {
  const { popup, results } = await openPanel()
  const footer = popup.querySelector<HTMLElement>('[data-popup-footer]')!
  const initial = footer.offsetTop
  results.scrollTop = results.scrollHeight
  expect(results.scrollTop).toBeGreaterThan(0)
  expect(footer.offsetTop).toBe(initial)
  expect(popup.scrollHeight).toBe(popup.clientHeight)
  await page.viewport(360, 110)
  await expect
    .poll(() => popup.scrollHeight - popup.clientHeight)
    .toBeGreaterThan(0)
  expect(results.clientHeight).toBeGreaterThanOrEqual(32)
  popup.scrollTop = popup.scrollHeight
  expect(popup.scrollTop).toBeGreaterThan(0)
  expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    popup.getBoundingClientRect().bottom + 1,
  )
})
test('PVP4: Escape returns focus from a constrained popup', async () => {
  const { popup, trigger } = await openPanel()
  await page.viewport(360, 110)
  await expect.poll(() => popup.offsetHeight).toBeLessThan(110)
  await expect
    .poll(() => document.activeElement === popup.querySelector('input'))
    .toBe(true)
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement === trigger).toBe(true)
})

test('UIKB38: only the search results component owns the scrolling layout', async () => {
  const { popup, results } = await openPanel()
  expect(getComputedStyle(results).overflowY).toBe('auto')
  const foreign = document.createElement('div')
  foreign.setAttribute('data-popup-search-results', '')
  foreign.textContent = 'Other'
  onTestFinished(() => foreign.remove())
  for (const parent of [document.body, popup]) {
    parent.append(foreign)
    const style = getComputedStyle(foreign)
    expect(style.overflowY).toBe('visible')
    expect(style.maxBlockSize).toBe('none')
  }
})
