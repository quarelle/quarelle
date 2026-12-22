import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ReactNode } from 'react'
import {
  Button,
  Popover,
  TextField,
  type PopoverContentProps,
} from '@quarelle/ui'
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

type Args = Pick<
  PopoverContentProps,
  'side' | 'align' | 'width' | 'maxHeight'
> & { disabled?: boolean }

function useCopy() {
  return useStoryLocale() === 'ru'
    ? {
        open: 'Детали встречи',
        edit: 'Изменить встречу',
        field: 'Название встречи',
        cancel: 'Отменить',
        save: 'Сохранить',
        room: 'Переговорная «Север»',
        time: '14:30 – 15:00',
        close: 'Закрыть',
        address: 'Как пройти',
        directions: 'Третий этаж, напротив лифта.',
        closed: 'Панель закрыта',
        opened: 'Панель открыта',
        schedule: 'Расписание',
        slots: 'Свободное время',
      }
    : {
        open: 'Meeting details',
        edit: 'Edit meeting',
        field: 'Meeting name',
        cancel: 'Cancel',
        save: 'Save',
        room: 'North meeting room',
        time: '14:30 – 15:00',
        close: 'Close',
        address: 'Directions',
        directions: 'Third floor, opposite the lift.',
        closed: 'Panel closed',
        opened: 'Panel open',
        schedule: 'Schedule',
        slots: 'Available times',
      }
}

function Meeting({
  disabled,
  children,
  heading = true,
  actions = true,
  ...layout
}: Args & { children?: ReactNode; heading?: boolean; actions?: boolean }) {
  const t = useCopy()
  return (
    <Popover>
      <Popover.Trigger>
        <Button disabled={disabled}>{t.open}</Button>
      </Popover.Trigger>
      <Popover.Content label={heading ? undefined : t.open} {...layout}>
        {heading && <Popover.Header>{t.room}</Popover.Header>}
        <Popover.Body>
          {children ? (
            <>
              <div style={{ paddingBlock: 'var(--qrl-comp-popup-padding)' }}>
                {t.time}
              </div>
              {children}
            </>
          ) : (
            t.time
          )}
        </Popover.Body>
        {actions && (
          <Popover.Footer>
            <Popover.Close>
              <Button>{t.close}</Button>
            </Popover.Close>
          </Popover.Footer>
        )}
      </Popover.Content>
    </Popover>
  )
}

function Stage({ children }: { children: ReactNode }) {
  return (
    <UiCanvas>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          minHeight: 340,
          width: '100%',
        }}
      >
        {children}
      </div>
    </UiCanvas>
  )
}

const meta = {
  title: 'Quarelle/UI Kit/Popover',
  id: 'tessera-ui-popover',
  args: {
    side: 'bottom',
    align: 'start',
    width: 248,
    maxHeight: 300,
    disabled: false,
  },
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['top', 'bottom', 'left', 'right'],
    },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
    width: {
      control: 'select',
      options: ['content', 'trigger', 200, 248, 320],
    },
    maxHeight: { control: { type: 'range', min: 80, max: 400, step: 8 } },
    disabled: { control: 'boolean' },
  },
  render: (args: Args) => (
    <Stage>
      <Meeting {...args} />
    </Stage>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const PopoverPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'side',
    'align',
    'width',
    'maxHeight',
    'disabled',
  ),
}
export const PopoverVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: () => (
    <Stage>
      <VariantGrid
        rows={[
          { label: 'Body', heading: false, actions: false },
          { label: 'Header + Body', heading: true, actions: false },
          { label: 'Body + Footer', heading: false, actions: true },
          { label: 'Header + Body + Footer', heading: true, actions: true },
        ].map(({ label, heading, actions }) => ({
          label,
          cells: [
            <Meeting
              key={label}
              heading={heading}
              actions={actions}
              width={220}
            />,
          ],
        }))}
      />
    </Stage>
  ),
}

export const PopoverPlacement: Story = {
  name: 'Placement',
  parameters: noControls(),
  render: () => (
    <Stage>
      <VariantGrid
        rows={(['top', 'bottom', 'left', 'right'] as const).map(side => ({
          label: side,
          cells: [<Meeting key={side} side={side} width={220} />],
        }))}
      />
    </Stage>
  ),
}
function Controlled() {
  const [open, setOpen] = useState(false)
  const t = useCopy()
  return (
    <Stage>
      <div style={{ display: 'grid', gap: 8 }}>
        <Popover open={open} onOpenChange={setOpen}>
          <Popover.Trigger>
            <Button>{t.open}</Button>
          </Popover.Trigger>
          <Popover.Content width={248}>
            <Popover.Header>{t.room}</Popover.Header>
            <Popover.Body>{t.time}</Popover.Body>
            <Popover.Footer>
              <Button onClick={() => setOpen(false)}>{t.close}</Button>
            </Popover.Footer>
          </Popover.Content>
        </Popover>
        <output style={storyCaption}>{open ? t.opened : t.closed}</output>
      </div>
    </Stage>
  )
}
export const PopoverControlled: Story = {
  name: 'Controlled',
  parameters: noControls(),
  render: () => <Controlled />,
}

function Sizing() {
  const t = useCopy()
  return (
    <Stage>
      <VariantGrid
        rows={(['content', 'trigger', 300] as const).map(width => ({
          label: String(width),
          cells: [
            <Popover key={width}>
              <Popover.Trigger>
                <Button style={{ width: 182 }}>{t.schedule}</Button>
              </Popover.Trigger>
              <Popover.Content width={width} maxHeight={184}>
                <Popover.Header>{t.slots}</Popover.Header>
                <Popover.Body>
                  {Array.from({ length: 10 }, (_, i) => (
                    <div
                      key={i}
                      style={{ paddingBlock: 'var(--qrl-comp-popup-padding)' }}
                    >
                      {9 + i}:00 – {9 + i}:30
                    </div>
                  ))}
                </Popover.Body>
                <Popover.Footer>
                  <Popover.Close>
                    <Button>{t.close}</Button>
                  </Popover.Close>
                </Popover.Footer>
              </Popover.Content>
            </Popover>,
          ],
        }))}
      />
    </Stage>
  )
}
export const PopoverSizing: Story = {
  name: 'Sizing',
  parameters: noControls(),
  render: () => <Sizing />,
}

function MeetingForm({
  series = false,
  width = 280,
  maxHeight,
}: Pick<PopoverContentProps, 'width' | 'maxHeight'> & { series?: boolean }) {
  const t = useCopy()
  const ru = useStoryLocale() === 'ru'
  const [name, setName] = useState('')
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  return (
    <Popover
      open={open}
      onOpenChange={next => {
        if (next) setDraft(name)
        setOpen(next)
      }}
    >
      <Popover.Trigger>
        <Button>{name || t.edit}</Button>
      </Popover.Trigger>
      <Popover.Content width={width} maxHeight={maxHeight}>
        <Popover.Header>
          {series
            ? ru
              ? 'Изменить название еженедельной встречи команды'
              : 'Rename the weekly meeting for the entire team'
            : t.edit}
        </Popover.Header>
        <Popover.Body>
          <TextField
            label={t.field}
            value={draft}
            onValueChange={setDraft}
            description={
              series
                ? ru
                  ? 'Новое название появится в календарях участников у всех будущих встреч. Названия прошедших встреч сохранятся.'
                  : 'The new name will appear on all future meetings in participants’ calendars. Past meetings will keep their original names.'
                : undefined
            }
          />
        </Popover.Body>
        <Popover.Footer>
          <Popover.Close>
            <Button variant="ghost">
              {series
                ? ru
                  ? 'Отменить изменения'
                  : 'Discard changes'
                : t.cancel}
            </Button>
          </Popover.Close>
          <Button
            disabled={!draft.trim()}
            onClick={() => {
              setName(draft.trim())
              setOpen(false)
            }}
          >
            {series
              ? ru
                ? 'Сохранить для всех будущих встреч'
                : 'Save for all upcoming meetings'
              : t.save}
          </Button>
        </Popover.Footer>
      </Popover.Content>
    </Popover>
  )
}
export const PopoverLongLabel: Story = {
  name: 'Long title and actions',
  parameters: noControls(),
  render: function LongLabel() {
    const ru = useStoryLocale() === 'ru'
    return (
      <Stage>
        <VariantGrid
          columns={[
            ru ? 'Ширина и предел высоты' : 'Width and maximum height',
            ru ? 'Встреча' : 'Meeting',
          ]}
          rows={(
            [
              [500, 300],
              [220, 240],
              [220, 144],
            ] as const
          ).map(([width, height]) => ({
            cells: [
              <span key="size" style={storyCaption}>
                {width} × {height} px
              </span>,
              <MeetingForm
                key="meeting"
                series
                width={width}
                maxHeight={height}
              />,
            ],
          }))}
        />
      </Stage>
    )
  },
}
export const PopoverForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: () => (
    <Stage>
      <MeetingForm />
    </Stage>
  ),
}
function Nested() {
  const t = useCopy()
  return (
    <Stage>
      <Meeting width={242}>
        <Popover>
          <Popover.Trigger>
            <Button variant="ghost">{t.address}</Button>
          </Popover.Trigger>
          <Popover.Content side="right" width={196}>
            <Popover.Header>{t.address}</Popover.Header>
            <Popover.Body>{t.directions}</Popover.Body>
            <Popover.Footer>
              <Popover.Close>
                <Button>{t.close}</Button>
              </Popover.Close>
            </Popover.Footer>
          </Popover.Content>
        </Popover>
      </Meeting>
    </Stage>
  )
}
export const PopoverNested: Story = {
  name: 'Nested',
  parameters: noControls(),
  render: () => <Nested />,
}

function FocusReturn() {
  const ru = useStoryLocale() === 'ru'
  const t = useCopy()
  const [booked, setBooked] = useState(false)
  return (
    <Stage>
      <div
        role="region"
        aria-label={t.schedule}
        tabIndex={0}
        style={{
          height: 136,
          overflow: 'auto',
          padding: 8,
          display: 'grid',
          gap: 12,
        }}
      >
        <Popover>
          <Popover.Trigger>
            <Button disabled={booked}>
              {booked ? (ru ? 'Встреча назначена' : 'Meeting booked') : t.open}
            </Button>
          </Popover.Trigger>
          <Popover.Content width={220}>
            <Popover.Header>{t.room}</Popover.Header>
            <Popover.Body>{t.time}</Popover.Body>
            <Popover.Footer>
              <Popover.Close>
                <Button onClick={() => setBooked(true)}>
                  {ru ? 'Назначить встречу' : 'Book meeting'}
                </Button>
              </Popover.Close>
            </Popover.Footer>
          </Popover.Content>
        </Popover>
        <Button variant="ghost" onClick={() => setBooked(false)}>
          {ru ? 'Сбросить пример' : 'Reset example'}
        </Button>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} style={storyCaption}>
            {15 + i}:00 – {15 + i}:30
          </span>
        ))}
      </div>
    </Stage>
  )
}

export const PopoverFocusReturn: Story = {
  name: 'Focus return',
  parameters: noControls(),
  render: () => <FocusReturn />,
}
