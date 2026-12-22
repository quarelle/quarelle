import { Confirmation } from './__mocks__/ActionConfirmation'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLayoutEffect, useRef, useState } from 'react'
import { Alert, Button, type AlertProps } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import {
  useStoryLabels,
  useStoryLocale,
} from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

import styles from './UI.Alert.module.css'

function useCopy() {
  const labels = useStoryLabels()
  const ru = useStoryLocale() === 'ru'
  return {
    neutral: ru ? 'Данные обновляются каждый час' : 'Data refreshes every hour',
    success: ru ? 'Данные обновлены' : 'Data updated',
    warning: ru ? 'Часть данных устарела' : 'Some data is out of date',
    error: labels.loadErrorTitle,
    offline: ru ? 'Сбой связи' : 'Connection lost',
    plain: ru ? 'Без кнопок' : 'No buttons',
    dismissOnly: ru ? 'Закрытие' : 'Dismiss',
    actionOnly: ru ? 'Действие' : 'Action',
    both: ru ? 'Действие и закрытие' : 'Action and dismiss',
    retry: labels.loadRetry,
    reconnect: ru
      ? 'Повторить подключение к серверу данных'
      : 'Retry the connection to the data server',
    close: labels.loadErrorDismiss,
    again: ru ? 'Показать снова' : 'Show again',
    show: ru ? 'Показать уведомление' : 'Show notification',
    details: ru
      ? 'До восстановления соединения доступны только сохранённые данные.'
      : 'Only previously saved data is available until the connection is restored.',
  }
}
type Args = {
  layout: NonNullable<AlertProps['layout']>
  icon: boolean
  action: boolean
  dismissible: boolean
  description: boolean
}
// Only an explicit action that removes its own button should move focus.
function useNextAction(resolve: () => HTMLButtonElement | null) {
  const requested = useRef(false)
  useLayoutEffect(() => {
    if (!requested.current) return
    requested.current = false
    resolve()?.focus({ preventScroll: true })
  })
  return () => {
    requested.current = true
  }
}

function Refresh({
  layout,
  icon,
  action,
  dismissible,
  description,
  title,
  narrow = false,
}: Args & { title?: string; narrow?: boolean }) {
  const t = useCopy()
  const [shown, setShown] = useState(true)
  const [updated, setUpdated] = useState(false)
  const example = useRef<HTMLDivElement>(null)
  const again = useRef<HTMLButtonElement>(null)
  const focusNext = useNextAction(
    () => again.current ?? example.current?.querySelector('button') ?? null,
  )
  return (
    <div
      ref={example}
      style={{
        width: narrow ? 280 : description ? 480 : 364,
        maxWidth: '100%',
        minWidth: 0,
      }}
    >
      <Alert
        shown={shown}
        layout={layout}
        icon={icon ? undefined : false}
        tone={updated ? 'success' : 'error'}
        title={
          updated ? t.success : (title ?? (description ? t.offline : t.error))
        }
        description={!updated && description ? t.details : undefined}
        action={
          action &&
          !updated && (
            <Button
              onClick={() => {
                focusNext()
                setUpdated(true)
              }}
            >
              {narrow ? t.reconnect : t.retry}
            </Button>
          )
        }
        dismiss={
          dismissible
            ? {
                label: t.close,
                onClick: () => {
                  focusNext()
                  setShown(false)
                },
              }
            : undefined
        }
      />
      <div
        className={styles.repeat}
        data-separated={(shown && updated) || undefined}
      >
        {(!shown || updated) && (
          <Button
            ref={again}
            variant="ghost"
            onClick={() => {
              focusNext()
              setUpdated(false)
              setShown(true)
            }}
          >
            {t.again}
          </Button>
        )}
      </div>
    </div>
  )
}
function DiscardChanges() {
  const ru = useStoryLocale() === 'ru'
  const [answer, setAnswer] = useState<'keep' | 'discard' | null>(null)
  const next = useRef<HTMLButtonElement>(null)
  const focusNext = useNextAction(() => next.current)
  function choose(value: typeof answer) {
    focusNext()
    setAnswer(value)
  }
  if (answer) {
    const kept = ru
      ? 'Правки остались в черновике'
      : 'Changes kept in the draft'
    const discarded = ru ? 'Правки сброшены' : 'Changes discarded'
    return (
      <Alert
        role="status"
        title={answer === 'keep' ? kept : discarded}
        layout="stacked"
        action={
          <Button ref={next} variant="ghost" onClick={() => choose(null)}>
            {ru ? 'Повторить пример' : 'Restart example'}
          </Button>
        }
      />
    )
  }
  return (
    <Confirmation
      kind="edits"
      keepRef={next}
      onKeep={() => choose('keep')}
      onConfirm={() => choose('discard')}
    />
  )
}

function AutoHide() {
  const t = useCopy()
  const [shown, setShown] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <div
      style={{
        display: 'grid',
        justifyItems: 'start',
        gap: 12,
        minHeight: 88,
        alignContent: 'start',
      }}
    >
      <Button
        ref={trigger}
        disabled={shown}
        focusableWhenDisabled
        onClick={() => setShown(true)}
      >
        {t.show}
      </Button>
      <Alert
        tone="success"
        role="status"
        title={t.success}
        shown={shown}
        hideAfter={5000}
        onHide={() => setShown(false)}
        dismiss={{
          label: t.close,
          onClick: () => {
            setShown(false)
            trigger.current?.focus()
          },
        }}
      />
    </div>
  )
}
const meta = {
  title: 'Quarelle/UI Kit/Alert',
  id: 'tessera-ui-alert',
  parameters: { requirements: ['LE19'] },
  args: {
    layout: 'inline',
    icon: true,
    action: true,
    dismissible: true,
    description: false,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['inline', 'stacked'] },
  },
  render: (args: Args) => (
    <UiCanvas>
      <Refresh {...args} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const AlertPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'layout',
    'icon',
    'description',
    'action',
    'dismissible',
  ),
}
export const AlertVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const t = useCopy()
    return (
      <UiCanvas>
        <div className={styles.matrix}>
          <VariantGrid
            rows={(['neutral', 'success', 'warning', 'error'] as const).map(
              tone => ({
                label: tone,
                cells: [
                  <Alert
                    key={tone}
                    style={{ width: 364, maxWidth: '100%' }}
                    tone={tone}
                    title={t[tone]}
                  />,
                ],
              }),
            )}
          />
          <VariantGrid
            rows={[
              { label: t.plain, action: false, dismissible: false },
              { label: t.dismissOnly, action: false, dismissible: true },
              { label: t.actionOnly, action: true, dismissible: false },
              { label: t.both, action: true, dismissible: true },
            ].map(({ label, action, dismissible }) => ({
              label,
              cells: [
                <Refresh
                  key={label}
                  title={t.offline}
                  {...meta.args}
                  action={action}
                  dismissible={dismissible}
                />,
              ],
            }))}
          />
        </div>
      </UiCanvas>
    )
  },
}
export const AlertLayout: Story = {
  name: 'Layout',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <div className={styles.matrix}>
        <VariantGrid
          rows={(['inline', 'stacked', 'narrow'] as const).map(layout => ({
            label: layout === 'narrow' ? 'inline · 280 px' : layout,
            cells: [
              <Refresh
                key={layout}
                {...meta.args}
                layout={layout === 'narrow' ? 'inline' : layout}
                narrow={layout === 'narrow'}
                description
              />,
            ],
          }))}
        />
      </div>
    </UiCanvas>
  ),
}
export const AlertConfirmation: Story = {
  name: 'Confirmation',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <DiscardChanges />
    </UiCanvas>
  ),
}
export const AlertHidesByItself: Story = {
  name: 'Auto hide',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <AutoHide />
    </UiCanvas>
  ),
}
