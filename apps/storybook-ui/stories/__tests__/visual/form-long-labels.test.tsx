import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { LongLabels } from '../../patterns/forms.stories'
import { StoryLocaleProvider } from '../../../../../examples/storybook/shared/__mocks__/storyLocale'
import '../../../../../libs/ui/theme/src/theme.css'

const Forms = LongLabels.render

test.each(['ru', 'en'] as const)(
  'Long translations keep errors, hints and form actions accessible together (%s)',
  async locale => {
    const view = await render(
      <StoryLocaleProvider value={locale}>
        <Forms />
      </StoryLocaleProvider>,
    )
    const forms = view.container.querySelectorAll('form')
    expect(forms).toHaveLength(2)
    expect(forms[0]!.querySelector('label')!.textContent).toContain(
      locale === 'ru' ? 'Ссылка' : 'Link',
    )
    for (const form of forms) {
      const url = form.querySelector('input[type=url]')!
      const email = form.querySelector('input[type=email]')!
      const submit = form.querySelector('button[type=submit]')!
      const reset = form.querySelector('button[type=reset]')!
      const initial = new FormData(form)
      await userEvent.click(submit)
      expect(document.activeElement).toBe(url)
      expect(form.querySelectorAll('[role=alert]')).toHaveLength(2)
      for (const input of [url, email]) {
        const ids = input.getAttribute('aria-describedby')!.split(' ')
        expect(ids).toHaveLength(2)
        for (const id of ids) {
          const message = document.getElementById(id)!
          expect(message.scrollHeight).toBeLessThanOrEqual(
            message.clientHeight + 1,
          )
          expect(message.getBoundingClientRect().bottom).toBeLessThanOrEqual(
            submit.getBoundingClientRect().top,
          )
        }
      }
      expect(form.scrollWidth).toBeLessThanOrEqual(form.clientWidth)
      expect(
        reset.getBoundingClientRect().top >=
          submit.getBoundingClientRect().bottom,
      ).toBe(form.clientWidth === 204)
      await userEvent.fill(url, 'https://example.com/report')
      await userEvent.click(submit)
      expect(document.activeElement).toBe(email)
      expect(form.querySelectorAll('[role=alert]')).toHaveLength(1)
      await userEvent.fill(email, 'team@example.com')
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(submit)
      await userEvent.keyboard('{Enter}')
      expect(form.querySelector('output')).toBeTruthy()
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(reset)
      await userEvent.keyboard('{Enter}')
      await expect
        .poll(() => Array.from(new FormData(form)))
        .toEqual(Array.from(initial))
      expect(form.querySelector('output,[role=alert]')).toBeNull()
    }
  },
)
