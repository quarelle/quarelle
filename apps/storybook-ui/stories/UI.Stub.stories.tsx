import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { expect, userEvent, waitFor } from 'storybook/test'

import {
  Button,
  EmptyState,
  LoadErrorState,
  Stub,
  type StubProps,
} from '@quarelle/ui'
import { useAsyncAction } from './__mocks__/asyncAction'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  VariantGrid,
  storyCaption,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

const copy = {
  ru: {
    empty: 'Нет документов',
    error: 'Не удалось загрузить документы',
    folderError: 'Не удалось загрузить документы из общей папки проекта',
    reload: 'Повторить загрузку документов',
    reason: 'Сервер не ответил вовремя.',
    long: 'Сервер не ответил вовремя. Проверьте подключение к интернету и попробуйте загрузить документы ещё раз.',
    retry: 'Повторить',
    refresh: 'Обновить',
    width: 'Ширина',
    height: 'Высота',
  },
  en: {
    empty: 'No documents',
    error: 'Could not load documents',
    folderError: 'Could not load documents from the shared project folder',
    reload: 'Try loading the documents again',
    reason: 'The server timed out.',
    long: 'The server did not respond in time. Check your internet connection and try loading the documents again.',
    retry: 'Retry',
    refresh: 'Refresh',
    width: 'Width',
    height: 'Height',
  },
}
type Args = Pick<StubProps, 'size' | 'description'> & {
  title?: string
  illustration?: boolean
  action?: boolean
}

function Example({ title, description, size, illustration, action }: Args) {
  const text = copy[useStoryLocale()]
  const request = useAsyncAction()
  const props = {
    size,
    title: title || text.empty,
    description,
    action: action && <Button {...request}>{text.refresh}</Button>,
  }
  return illustration ? <EmptyState {...props} /> : <Stub {...props} />
}

const meta = {
  title: 'Quarelle/UI Kit/Stub',
  id: 'tessera-ui-stub',
  args: {
    size: 'default',
    title: '',
    description: '',
    illustration: true,
    action: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['default', 'compact'] },
    title: { control: 'text' },
    description: { control: 'text' },
    illustration: { control: 'boolean' },
    action: { control: 'boolean' },
  },
  render: args => (
    <UiCanvas>
      <Example {...args} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<Args>

export const StubPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'size',
    'title',
    'description',
    'illustration',
    'action',
  ),
}

export const StubVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <VariantGrid
        columns={['Default', 'Compact']}
        rows={[
          {
            cells: [
              <Example key="default" illustration />,
              <Example key="compact" illustration size="compact" />,
            ],
          },
        ]}
      />
    </UiCanvas>
  ),
}

export const StubWithAction: Story = {
  name: 'With action',
  parameters: noControls(),
  render: function WithAction() {
    const text = copy[useStoryLocale()]
    const request = useAsyncAction()
    return (
      <UiCanvas>
        <LoadErrorState
          title={text.error}
          description={text.reason}
          retryLabel={text.retry}
          onRetry={request.onClick}
          pending={request.pending}
        />
      </UiCanvas>
    )
  },
  play: async ({ canvasElement, globals }) => {
    if (globals.catalog !== true) return
    const stub = canvasElement.querySelector('[data-stub]')!
    const picture = stub.querySelector('svg')
    const message = stub.textContent
    const button = stub.querySelector('button')!
    await userEvent.click(button)
    await waitFor(() => expect(button).toHaveAttribute('aria-busy', 'true'))
    await waitFor(() => expect(button).not.toHaveAttribute('aria-busy'), {
      timeout: 3000,
    })
    expect(stub.querySelector('svg')).toBe(picture)
    expect(stub.textContent).toBe(message)
  },
}

function FolderError({
  width,
  height,
  size,
}: {
  width: number
  height: number
  size: StubProps['size']
}) {
  const text = copy[useStoryLocale()]
  const request = useAsyncAction()
  return (
    <LoadErrorState
      size={size}
      style={{
        width,
        height,
        maxWidth: '100%',
        outline: '1px solid var(--qrl-comp-frame-border-color)',
      }}
      title={text.folderError}
      description={text.long}
      retryLabel={text.reload}
      onRetry={request.onClick}
      pending={request.pending}
    />
  )
}

export const StubLongDescription: Story = {
  name: 'Long text and actions',
  parameters: noControls(),
  render: function LongText() {
    return (
      <UiCanvas>
        <VariantGrid
          rows={(
            [
              [520, 340, 'default'],
              [220, 300, 'default'],
              [220, 140, 'compact'],
            ] as const
          ).map(([width, height, size]) => ({
            label:
              (size === 'default' ? 'Default' : 'Compact') +
              ' · ' +
              width +
              ' × ' +
              height +
              ' px',
            cells: [
              <FolderError
                key={height}
                width={width}
                height={height}
                size={size}
              />,
            ],
          }))}
        />
      </UiCanvas>
    )
  },
}

export const StubResponsive: Story = {
  name: 'Responsive',
  parameters: noControls(),
  render: function Responsive() {
    const text = copy[useStoryLocale()]
    const request = useAsyncAction()
    const [width, setWidth] = useState(320)
    const [height, setHeight] = useState(352)
    return (
      <UiCanvas>
        <div
          style={{
            width: 380,
            maxWidth: '100%',
            display: 'grid',
            justifyItems: 'center',
            gap: 12,
          }}
        >
          {(
            [
              [text.width, width, setWidth, 140, 380],
              [text.height, height, setHeight, 96, 360],
            ] as const
          ).map(([label, value, set, min, max]) => (
            <label
              key={label}
              style={{
                ...storyCaption,
                display: 'flex',
                gap: 8,
                alignItems: 'center',
              }}
            >
              {label}
              <input
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={event => set(event.target.valueAsNumber)}
              />
              {value} px
            </label>
          ))}
          <LoadErrorState
            style={{
              width,
              height,
              maxWidth: '100%',
              outline: '1px solid var(--qrl-comp-frame-border-color)',
            }}
            title={text.error}
            description={text.reason}
            retryLabel={text.retry}
            onRetry={request.onClick}
            pending={request.pending}
          />
        </div>
      </UiCanvas>
    )
  },
}
