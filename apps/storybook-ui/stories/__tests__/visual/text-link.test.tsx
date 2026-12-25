import { composeStories } from '@storybook/react-vite'
import { createRef } from 'react'
import { expect, onTestFinished, test, vi } from 'vitest'
import { TextLink } from '@quarelle/ui'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import styles from './article.module.css'
import * as stories from '../../UI.TextLink.stories'

const { TextLinkOverflow: Overflow } = composeStories(stories)

test('TextLink forwards focus and respects cancelled keyboard activation', async () => {
  const ref = createRef<HTMLAnchorElement>()
  const activated = vi.fn()
  const before = location.href
  const view = await render(
    <TextLink
      ref={ref}
      href="#cancelled-navigation"
      onClick={event => {
        event.preventDefault()
        activated(event.currentTarget)
      }}
    >
      Details
    </TextLink>,
  )
  const link = view.container.querySelector('a')!
  expect(ref.current).toBe(link)
  ref.current!.focus()
  expect(document.activeElement).toBe(link)
  await userEvent.keyboard('{Enter}')
  expect(activated).toHaveBeenCalledExactlyOnceWith(link)
  expect(location.href).toBe(before)
})

test('TLW1: a phrase and a URL wrap without clipping or extra tab stops', async () => {
  const { innerWidth, innerHeight } = window
  await page.viewport(1000, 650)
  onTestFinished(() => page.viewport(innerWidth, innerHeight))
  const { container } = await render(<Overflow />)
  await document.fonts.ready
  const links = container.querySelectorAll('a')
  expect(links).toHaveLength(4)
  links[1]!.focus()
  for (const i of [2, 3]) {
    const link = links[i]!
    const wide = links[i - 2]!
    expect(link.textContent).toBe(wide.textContent)
    expect(link.href).toBe(wide.href)
    expect(wide.getClientRects()).toHaveLength(1)
    expect(link.getClientRects().length).toBeGreaterThan(1)
    const box = link.parentElement!
    expect(box.clientWidth).toBe(200)
    expect(box.scrollWidth).toBe(box.clientWidth)
    await userEvent.tab()
    expect(document.activeElement).toBe(link)
    const style = getComputedStyle(link)
    expect(style.textDecorationLine).toBe('underline')
    expect(style.textDecorationThickness).toBe('2px')
    expect(style.textUnderlineOffset).toBe('3px')
  }
})

test('TLW2: static article and footer links keep the complete file name within the available width', async () => {
  const file = 'OpenSourceSoftwareLicenseAgreement.pdf'
  const { container } = await render(
    <div style={{ width: 180 }}>
      <article className={styles.prose}>
        <a href={file}>{file}</a>
      </article>
      <nav
        className={`${styles.prose} ${styles.muted}`}
        style={{ display: 'flex' }}
      >
        <a href={file}>{file}</a>
      </nav>
    </div>,
  )
  for (const link of container.querySelectorAll('a')) {
    expect(link.textContent).toBe(file)
    expect(link.getAttribute('href')).toBe(file)
    const box = link.parentElement!
    expect(box.scrollWidth).toBe(box.clientWidth)
  }
})
