import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from 'storybook/test'
import { StatusSummaryTable } from './demos/StatusSummaryTable'
import { defaultSummaryOrder } from '../../../libs/plugins/features/status-summary/src/preview'
import { vrStates } from '../../../examples/storybook/shared/__mocks__/catalog'

import {
  DemoStory,
  guideArgs,
  stepAction,
  type DemoStoryStep,
} from './demos/DemoStory'
import { guideControls } from './__mocks__/utils/dataGridControls'
import { guideNext, stepDone, pollUntil, until } from './__mocks__/catalogPlay'
import type { StoryProps } from './DataGridStory.types'
type SummaryArgs = Parameters<typeof StatusSummaryTable>[0]

const meta = {
  title: 'Quarelle/DataGrid/Panels/Status bar',
  id: 'tessera-datagrid-panels-status-bar',
  parameters: { layout: 'fullscreen' },
} satisfies Meta<SummaryArgs>
export default meta

export const StatusBarPlayground: StoryObj<SummaryArgs> = {
  name: 'Playground',
  args: {
    mode: 'client',
    order: [...defaultSummaryOrder],
    preview: undefined,
    maxPreview: 2,
  },
  argTypes: {
    mode: { control: 'radio', options: ['client', 'pagination', 'infinite'] },
    order: {
      control: 'object',
      description: 'Show these active indicators first in the summary',
    },
    preview: {
      control: 'object',
      description: 'Ordered indicator IDs in the preview',
    },
    maxPreview: {
      control: {
        type: 'range',
        min: 0,
        max: defaultSummaryOrder.length,
        step: 1,
      },
    },
  },
  parameters: {
    ...vrStates('panel.statusBar'),
    controls: { include: ['mode', 'order', 'preview', 'maxPreview'] },
  },
  render: args => (
    <div style={{ padding: 16, maxWidth: 1920, marginInline: 'auto' }}>
      <StatusSummaryTable {...args} />
    </div>
  ),
}
const summaryButton = (root: HTMLElement) =>
  within(root).queryByRole('button', { name: /Table status|Состояние таблицы/ })
const recordButton = () =>
  within(document.body).queryByRole('button', {
    name: /^(Records in table|Записей в таблице)/,
  })
const steps: readonly DemoStoryStep[] = [
  {
    title: { ru: 'Краткая сводка', en: 'Status preview' },
    hint: {
      ru: 'Нижняя панель показывает два показателя.',
      en: 'The status bar previews two indicators.',
    },
  },
  {
    title: { ru: 'Все показатели таблицы', en: 'All table indicators' },
    hint: {
      ru: 'Откройте сводку, чтобы увидеть остальные показатели.',
      en: 'Open the summary to see the remaining indicators.',
    },
    enter: stepAction(async (root, { signal }) => {
      await pollUntil(() => !!summaryButton(root), signal)
      summaryButton(root)!.click()
      await pollUntil(() => !!recordButton(), signal)
    }),
  },
  {
    title: { ru: 'Настройка из сводки', en: 'Settings from the summary' },
    hint: {
      ru: 'Количество записей ведёт к настройкам видимости колонок.',
      en: 'The record count opens column visibility settings.',
    },
    enter: stepAction(async (root, { signal }) => {
      if (!recordButton()) {
        await pollUntil(() => !!summaryButton(root), signal)
        summaryButton(root)!.click()
      }
      await pollUntil(() => !!recordButton(), signal)
      recordButton()!.click()
      await pollUntil(
        () => !!document.querySelector('[data-testid="view-settings-popover"]'),
        signal,
      )
    }),
  },
]
export const StatusSummaryNavigation: StoryObj<StoryProps> = {
  name: 'Summary navigation',
  parameters: {
    scenario: '0215/S6',
    requirements: ['VW20', 'VW22', 'VW26'],
    ...guideControls(),
  },
  render: args => (
    <DemoStory
      title={{
        ru: 'Переход из сводки к настройкам',
        en: 'From summary to settings',
      }}
      steps={steps}
      args={guideArgs({}, args)}
    >
      <StatusSummaryTable mode="client" maxPreview={2} />
    </DemoStory>
  ),
  play: async ({ canvasElement: canvas, globals, step }) => {
    if (globals.catalog !== true) return
    await step(steps[0]!.title.ru, async () => {
      await until(() => expect(summaryButton(canvas)).toBeVisible())
    })
    await step(steps[1]!.title.ru, async () => {
      await guideNext(canvas)
      await stepDone(canvas)
      await until(() => expect(recordButton()).toBeVisible())
    })
    await step(steps[2]!.title.ru, async () => {
      await guideNext(canvas)
      await stepDone(canvas)
      await until(() =>
        expect(
          within(document.body).getByTestId('view-settings-popover'),
        ).toBeVisible(),
      )
    })
  },
}
