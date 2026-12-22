import { composeStories } from '@storybook/react-vite'
import { test, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent, within, waitFor } from 'storybook/test'
import * as stories from '../../DataGrid.Panels.StatusBar.stories'
const { StatusBarPlayground } = composeStories(stories)
test.each(['client', 'pagination', 'infinite'] as const)(
  'Status summary navigation in %s mode',
  async mode => {
    const { container: canvasElement } = await render(
      <StatusBarPlayground mode={mode} />,
    )
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const bar = within(await canvas.findByTestId('data-grid-status-bar'))
    const scroller = canvasElement.querySelector<HTMLElement>(
      '.data-grid__container',
    )!
    await waitFor(() =>
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth),
    )
    scroller.scrollLeft = 100
    await expect(scroller.scrollLeft).toBeGreaterThan(0)
    scroller.scrollLeft = 0
    const trigger = bar.getByRole('button', {
      name: /Table status|Состояние таблицы/,
    })
    await expect(trigger).toHaveTextContent(/2/)
    if (mode === 'pagination' || mode === 'infinite') {
      const pageMode = mode === 'pagination'
      const ru = trigger.getAttribute('aria-label')?.includes('Состояние')
      const metric = pageMode
        ? ru
          ? 'Записей на странице'
          : 'Records on page'
        : ru
          ? 'Загружено записей'
          : 'Loaded records'
      await expect(trigger).toHaveTextContent(metric)
      await userEvent.click(trigger)
      const panel = within(await page.findByRole('dialog'))
      await expect(panel.getByText(metric, { exact: true })).toBeVisible()
      await userEvent.keyboard('{Escape}')
      return
    }
    const search = await canvas.findByRole('searchbox')
    await userEvent.click(trigger)
    const dialog = await page.findByRole('dialog')
    const panel = within(dialog)
    const entries = [
      ...dialog.querySelectorAll(
        '[data-popup-scroller] [data-popup-item-label]',
      ),
    ].map(el => el.firstChild!.textContent!)
    await expect(search).toHaveValue('a')
    await expect(entries).not.toContain(search.ariaLabel)
    const ru = trigger.getAttribute('aria-label')?.includes('Состояние')
    await expect(entries).toContain(
      ru ? 'Записей в таблице' : 'Records in table',
    )
    await expect(
      panel.getAllByText(ru ? 'Есть скрытые' : 'Some are hidden'),
    ).toHaveLength(2)
    await waitFor(() =>
      expect(
        panel.getByText(
          ru ? 'Сверху: 1. Есть скрытые' : 'Top: 1. Some are hidden',
        ),
      ).toBeVisible(),
    )
    await userEvent.keyboard('{Escape}')

    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.clear(search)
    await userEvent.click(trigger)
    const filtered = within(await page.findByRole('dialog'))
    await userEvent.click(
      await filtered.findByRole('button', {
        name: /Records in table|Записей в таблице/,
      }),
    )
    const settings = await page.findByTestId('view-settings-popover')
    await waitFor(() =>
      expect(
        settings.querySelector(
          '[data-view-settings-level="code"] [data-testid="view-settings-hidden"]',
        ),
      ).toHaveAccessibleName(ru ? 'Колонка скрыта' : 'Column hidden'),
    )
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.click(trigger)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.type(search, 'a')
    const row = canvasElement.querySelector<HTMLElement>(
      '[data-row-id="AU"] [role="checkbox"]',
    )!
    await userEvent.click(row)
    await waitFor(() => expect(trigger).toHaveTextContent(/3/))
  },
)
