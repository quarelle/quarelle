import { useDangerAction } from './__mocks__/ActionConfirmation'
import type {
  DemoMeta,
  DemoStory,
} from '../../../examples/storybook/shared/demoMeta'
import { useState, type ReactNode } from 'react'

import { ArrowUpRight, RotateCw, Save } from 'lucide-react'
import { expect, fn } from 'storybook/test'

import { Button, type ButtonProps } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from './__mocks__/WidthComparison'
import {
  ButtonActionExample,
  DangerExamples,
  VARIANT_LABELS,
} from './__mocks__/ButtonActionExample'
import {
  storyCaption,
  VariantGrid,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { playAsyncAction, useAsyncAction } from './__mocks__/asyncAction'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

type ButtonDemoProps = Omit<
  Extract<Parameters<typeof Button>[0], { href?: never }>,
  'start' | 'end' | 'children'
> & {
  withStart: boolean
  withEnd?: boolean
  count: number
  children?: ReactNode
}

function ButtonDemo({
  withStart,
  withEnd,
  count,
  children,
  onClick,
  ...props
}: ButtonDemoProps) {
  const ru = useStoryLocale() === 'ru'
  const [saved, setSaved] = useState(0)
  return (
    <UiCanvas>
      <Button
        {...props}
        onClick={event => {
          onClick?.(event)
          setSaved(n => n + 1)
        }}
        start={
          withStart ? <Save width={16} height={16} aria-hidden /> : undefined
        }
        end={withEnd && count > 0 ? '(' + count + ')' : undefined}
      >
        {children || (ru ? 'Сохранить' : 'Save')}
      </Button>
      <output style={storyCaption}>
        {saved > 0 && (ru ? 'Сохранено · ' : 'Saved · ') + saved}
      </output>
    </UiCanvas>
  )
}

const VARIANTS = ['outline', 'ghost', 'overlay'] as const

/** Button renders an action by default. Pass href to render a link with target and rel. */
const meta = {
  title: 'Quarelle/UI Kit/Button',
  id: 'tessera-ui-button',
  component: Button,
  render: args => <ButtonDemo {...args} />,
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    tone: {
      control: 'inline-radio',
      options: ['none', 'danger'],
      mapping: { none: undefined },
    },
    count: {
      control: { type: 'number', min: 0, step: 1 },
      if: { arg: 'withEnd' },
    },
    tooltip: { control: 'text' },
    focusableWhenDisabled: { if: { arg: 'disabled' } },
    tooltipWhenDisabled: { if: { arg: 'disabled' } },
  },
  args: {
    variant: 'outline',
    withStart: false,
    withEnd: false,
    count: 3,
    disabled: false,
    focusableWhenDisabled: false,
    tooltipWhenDisabled: false,
    pending: false,
    onClick: fn(),
  },
} satisfies DemoMeta<typeof ButtonDemo>

export default meta

type Story = DemoStory<typeof meta>

export const ButtonPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'children',
    'variant',
    'tone',
    'withStart',
    'withEnd',
    'count',
    'tooltip',
    'pending',
    'disabled',
    'focusableWhenDisabled',
    'tooltipWhenDisabled',
  ),
}

const RunButton = (
  props: Pick<ButtonProps, 'variant' | 'start' | 'end' | 'children'>,
) => <Button {...props} {...useAsyncAction()} />

export const ButtonVariants: Story = {
  name: 'Variants',
  parameters: { ...noControls(), requirements: ['UB9'] },
  render: function Render(_, { viewMode }) {
    const ru = useStoryLocale() === 'ru'
    const save = ru ? 'Сохранить' : 'Save'
    const [result, setResult] = useState({ label: '', count: 0 })
    const deletion = useDangerAction('row')
    const report = (label: string) => () => {
      deletion.reset()
      setResult(prev => ({ label, count: prev.count + 1 }))
    }
    const saved = ru ? 'Сохранено' : 'Saved'
    const status = (
      <output style={storyCaption}>
        {result.count > 0 && result.label + ' · ' + result.count}
      </output>
    )
    if (viewMode === 'docs')
      return (
        <UiCanvas>
          {VARIANTS.map(variant => (
            <Button key={variant} variant={variant} onClick={report(saved)}>
              {save}
            </Button>
          ))}
          {status}
        </UiCanvas>
      )
    const remove = ru ? 'Удалить' : 'Delete'
    return (
      <UiCanvas>
        <div style={{ overflowX: 'auto' }}>
          <VariantGrid
            columns={
              ru
                ? [
                    'Обычная',
                    'Ожидание',
                    'Недоступна',
                    'Опасное действие',
                    'Опасное действие + ожидание',
                    'Запустить',
                  ]
                : [
                    'Default',
                    'Pending',
                    'Disabled',
                    'Danger',
                    'Danger + Pending',
                    'Run action',
                  ]
            }
            rows={VARIANTS.map(variant => ({
              label: VARIANT_LABELS[variant],
              cells: [
                <Button variant={variant} onClick={report(saved)}>
                  {save}
                </Button>,
                <Button variant={variant} pending>
                  {save}
                </Button>,
                <Button variant={variant} disabled>
                  {save}
                </Button>,
                <Button
                  variant={variant}
                  tone="danger"
                  onClick={e => deletion.request(e.currentTarget)}
                >
                  {remove}
                </Button>,
                <Button variant={variant} tone="danger" pending>
                  {remove}
                </Button>,
                <RunButton variant={variant}>{save}</RunButton>,
              ],
            }))}
          />
        </div>
        {deletion.feedback ?? status}
      </UiCanvas>
    )
  },
  // Сценарий нажимает кнопки — только в тестах каталога, у человека история стоит в покое.
  play: async ({ canvasElement, globals }) => {
    if (globals.catalog !== true) return
    const buttons = [...canvasElement.querySelectorAll('button[data-variant]')]
    expect(buttons).toHaveLength(VARIANTS.length * 6)
    for (const [index, button] of buttons.entries()) {
      const row = Math.floor(index / 6)
      const column = index % 6
      expect(button).toHaveAttribute('data-variant', VARIANTS[row])
      expect(button.textContent).toBe(
        buttons[column === 3 || column === 4 ? 3 : 0]!.textContent,
      )
      if (column === 1 || column === 4)
        expect(button).toHaveAttribute('aria-busy', 'true')
      if (column === 2) expect(button).toBeDisabled()
    }
    await playAsyncAction(canvasElement, VARIANTS.length)
  },
}

export const ButtonComposition: Story = {
  name: 'Composition',
  parameters: noControls(),
  render: function Composition() {
    const ru = useStoryLocale() === 'ru'
    const retry = ru ? 'Повторить' : 'Retry'
    const rows = [
      { label: ru ? 'Иконка' : 'Icon', withStart: true, withEnd: false },
      { label: ru ? 'Количество' : 'Count', withStart: false, withEnd: true },
      { label: ru ? 'Оба элемента' : 'Both', withStart: true, withEnd: true },
    ]
    return (
      <UiCanvas>
        <VariantGrid
          columns={VARIANTS.map(variant => VARIANT_LABELS[variant])}
          rows={rows.map(({ label, ...props }) => ({
            label,
            cells: VARIANTS.map(variant => (
              <RunButton
                key={variant}
                variant={variant}
                start={
                  props.withStart ? (
                    <RotateCw width={16} height={16} aria-hidden />
                  ) : undefined
                }
                end={props.withEnd ? '(3)' : undefined}
              >
                {retry}
              </RunButton>
            )),
          }))}
        />
      </UiCanvas>
    )
  },
}

export const ButtonHierarchy: Story = {
  name: 'Hierarchy',
  parameters: noControls(),
  render: function Hierarchy() {
    const ru = useStoryLocale() === 'ru'
    const [result, setResult] = useState<'published' | 'draft' | null>(null)
    const [page, setPage] = useState(2)
    const row = {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 8,
    } as const
    return (
      <UiCanvas>
        <div style={{ display: 'grid', gap: 16, minWidth: 0 }}>
          <div
            role="group"
            aria-label={ru ? 'Публикация' : 'Publication'}
            style={row}
          >
            <Button onClick={() => setResult('published')}>
              {ru ? 'Опубликовать' : 'Publish'}
            </Button>
            <Button variant="ghost" onClick={() => setResult('draft')}>
              {ru ? 'Сохранить черновик' : 'Save draft'}
            </Button>
            <output style={storyCaption}>
              {result === 'published' && (ru ? 'Опубликовано' : 'Published')}
              {result === 'draft' && (ru ? 'Черновик сохранён' : 'Draft saved')}
            </output>
          </div>
          <div role="group" aria-label={ru ? 'Страницы' : 'Pages'} style={row}>
            <Button
              variant="ghost"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              {ru ? 'Предыдущая' : 'Previous'}
            </Button>
            <Button
              variant="ghost"
              disabled={page === 5}
              onClick={() => setPage(page + 1)}
            >
              {ru ? 'Следующая' : 'Next'}
            </Button>
            <output style={storyCaption}>
              {ru ? `Страница ${page} из 5` : `Page ${page} of 5`}
            </output>
          </div>
        </div>
      </UiCanvas>
    )
  },
}

export const ButtonLongLabel: Story = {
  name: 'Long label',
  parameters: noControls(),
  render: function LongLabel() {
    const ru = useStoryLocale() === 'ru'
    const save = useAsyncAction()
    return (
      <UiCanvas>
        <WidthComparison limit={184}>
          <Button {...save} start={<Save aria-hidden />}>
            {ru
              ? 'Сохранить изменения для всех встреч'
              : 'Save changes to all meetings'}
          </Button>
        </WidthComparison>
      </UiCanvas>
    )
  },
}

export const ButtonLinks: Story = {
  name: 'Links',
  parameters: noControls(),
  render: function Links(_, { viewMode }) {
    const ru = useStoryLocale() === 'ru'
    const links = (variant: (typeof VARIANTS)[number]) => [
      <Button
        key="current"
        variant={variant}
        href="https://developer.mozilla.org/"
        target="_top"
      >
        {ru ? 'Открыть MDN' : 'Open MDN'}
      </Button>,
      <Button
        key="new"
        variant={variant}
        end={<ArrowUpRight aria-hidden />}
        href="https://developer.mozilla.org/en-US/docs/Web/HTML"
        target="_blank"
        rel="noopener"
      >
        {ru
          ? 'Открыть справочник HTML в новой вкладке'
          : 'Open HTML reference in a new tab'}
      </Button>,
    ]
    if (viewMode === 'docs') return <UiCanvas>{links('outline')}</UiCanvas>
    return (
      <UiCanvas>
        <VariantGrid
          rows={VARIANTS.map(variant => ({
            label: VARIANT_LABELS[variant],
            cells: links(variant),
          }))}
          columns={
            ru
              ? ['Текущая вкладка', 'Новая вкладка']
              : ['Current tab', 'New tab']
          }
        />
      </UiCanvas>
    )
  },
}

export const ButtonDanger: Story = {
  name: 'Danger',
  parameters: noControls(),
  render: () => <DangerExamples variants={VARIANTS} />,
}

export const ButtonDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: () => <ButtonActionExample state="disabled" />,
}

export const ButtonPending: Story = {
  name: 'Pending',
  parameters: noControls(),
  render: () => <ButtonActionExample state="pending" />,
}

export const ButtonBusy: Story = {
  name: 'Busy',
  parameters: noControls(),
  render: () => <ButtonActionExample state="busy" />,
}

export const ButtonKeyboard: Story = {
  name: 'Keyboard',
  parameters: noControls(),
  render: function Keyboard() {
    const ru = useStoryLocale() === 'ru'
    const [count, setCount] = useState(0)
    return (
      <UiCanvas>
        <Button onClick={() => setCount(n => n + 1)}>
          {ru ? 'Добавить строку' : 'Add row'}
        </Button>
        <output style={storyCaption}>
          {ru ? 'Строк' : 'Rows'}: {count}
        </output>
      </UiCanvas>
    )
  },
}
