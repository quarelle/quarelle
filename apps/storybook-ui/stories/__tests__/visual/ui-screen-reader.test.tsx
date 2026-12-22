import { virtual } from '@guidepup/virtual-screen-reader'
import { composeStories } from '@storybook/react-vite'
import { expect, onTestFinished, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as accessibility from '../../standards/accessibility.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { ScreenReader } = composeStories(accessibility)
test('Virtual reader reads the error on return and announces progress and completion once', async () => {
  const view = await render(<ScreenReader />)
  const field = view.getByRole('textbox').element() as HTMLInputElement
  const button = view.getByRole('button').element()
  await virtual.start({ container: document.body })
  onTestFinished(() => virtual.stop())
  field.focus()
  await userEvent.tab()
  await expect
    .element(view.getByRole('alert'))
    .toHaveTextContent('Fill in this field.')
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}June{Tab} {Tab}{Enter}')
  expect(document.activeElement).toBe(button)
  await expect
    .poll(() => virtual.spokenPhraseLog(), { timeout: 4000 })
    .toContain('polite: Report “June” is ready with a chart.')
  const phrases = await virtual.spokenPhraseLog()
  expect(phrases).toContain(
    'textbox, Report name, Fill in this field. The name appears on the first page., invalid, required',
  )
  expect(phrases.filter(phrase => phrase.startsWith('polite:'))).toEqual([
    'polite: Preparing report…',
    'polite: Report “June” is ready with a chart.',
  ])
  expect(document.activeElement).toBe(button)
  expect(button.getAttribute('aria-disabled')).not.toBe('true')
})
