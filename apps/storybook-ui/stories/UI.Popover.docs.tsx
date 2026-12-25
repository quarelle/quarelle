import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Popover.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const popoverDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Popover opens a panel next to a button for additional information or actions.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { Button, Popover } from \'@quarelle/ui\'\n\n<Popover>\n  <Popover.Trigger>\n    <Button>Meeting details</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Meeting details">\n    North meeting room · 14:30 – 15:00\n  </Popover.Content>\n</Popover>'
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Place Header, Body and Footer directly inside Content. The title names the panel. Provide label when there is no visible title text. Changing Header and Footer preserves input and focus in Body.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<Popover>\n  <Popover.Trigger>\n    <Button>Meeting details</Button>\n  </Popover.Trigger>\n  <Popover.Content>\n    <Popover.Header>North meeting room</Popover.Header>\n    <Popover.Body>14:30 – 15:00</Popover.Body>\n    <Popover.Footer>\n      <Popover.Close>\n        <Button>Close</Button>\n      </Popover.Close>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  placement: guide.state({
    title: { ru: 'Положение панели', en: 'Placement' },
    description:
      'Choose the preferred side and alignment. The panel can flip near a window edge.',
    example:
      '<Popover>\n  <Popover.Trigger>\n    <Button>Meeting details</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Meeting details" side="right" align="center">\n    North meeting room\n  </Popover.Content>\n</Popover>',
  }),
  controlled: guide.state({
    title: { ru: 'Управление извне', en: 'Controlled visibility' },
    description:
      'Pass open and update it in onOpenChange so the application can also close the panel after an action.',
    example:
      'const [open, setOpen] = useState(false)\n\nreturn (\n  <Popover open={open} onOpenChange={setOpen}>\n    <Popover.Trigger>\n      <Button>Meeting details</Button>\n    </Popover.Trigger>\n    <Popover.Content label="Meeting details">\n      <Popover.Body>North meeting room</Popover.Body>\n      <Popover.Footer>\n        <Button onClick={() => setOpen(false)}>Close</Button>\n      </Popover.Footer>\n    </Popover.Content>\n  </Popover>\n)',
  }),
  sizing: guide.state({
    title: { ru: 'Размеры и прокрутка', en: 'Size and scrolling' },
    description:
      'Fit the content, match the button or set a pixel width. Body scrolls at the smallest of maxHeight, the theme limit and the available space. The whole panel can scroll when the title, one row and actions cannot fit together.',
    example:
      '<Popover>\n  <Popover.Trigger>\n    <Button>Schedule</Button>\n  </Popover.Trigger>\n  <Popover.Content width="trigger" maxHeight={184}>\n    <Popover.Header>Available times</Popover.Header>\n    <Popover.Body>\n      {times.map(time => <div key={time}>{time}</div>)}\n    </Popover.Body>\n    <Popover.Footer>\n      <Popover.Close>\n        <Button>Close</Button>\n      </Popover.Close>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>',
  }),
  longLabel: guide.state({
    title: { ru: 'Длинный заголовок и действия', en: 'Long title and actions' },
    description:
      'The title wraps. When the actions no longer fit side by side, the buttons stack. A button label wraps only if it cannot fit on a line of its own.',
    example:
      '<Popover.Content width={220} maxHeight={240}>\n  <Popover.Header>\n    Rename the weekly meeting for the entire team\n  </Popover.Header>\n  <Popover.Body>\n    <TextField label="Name" value={draft} onValueChange={setDraft} />\n  </Popover.Body>\n  <Popover.Footer>\n    <Popover.Close>\n      <Button variant="ghost">Discard changes</Button>\n    </Popover.Close>\n    <Button onClick={save}>Save for all upcoming meetings</Button>\n  </Popover.Footer>\n</Popover.Content>',
  }),
  form: guide.state({
    title: { ru: 'Форма в панели', en: 'Form actions' },
    description:
      'Place fields in Body and actions in Footer. In this example Save updates the meeting name. Cancel dismisses the panel without saving. While editing the name, press Escape once to revert the edit and again to close the panel.',
    example:
      '<Popover open={open} onOpenChange={handleOpenChange}>\n  <Popover.Trigger>\n    <Button>Edit meeting</Button>\n  </Popover.Trigger>\n  <Popover.Content width={280}>\n    <Popover.Header>Edit meeting</Popover.Header>\n    <Popover.Body>\n      <TextField label="Meeting name" value={draft} onValueChange={setDraft} />\n    </Popover.Body>\n    <Popover.Footer>\n      <Popover.Close>\n        <Button variant="ghost">Cancel</Button>\n      </Popover.Close>\n      <Button disabled={!draft.trim()} onClick={save}>Save</Button>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>',
  }),
  focusReturn: guide.state({
    title: { ru: 'Возврат фокуса', en: 'Focus return' },
    description:
      'Open the meeting details and scroll the schedule. When the trigger leaves view, the panel closes and focus moves from the panel to the schedule. Scroll back and book the meeting. The trigger becomes disabled, so focus moves to Reset example.',
    example:
      'function Booking({ slots }: { slots: string[] }) {\n  const [booked, setBooked] = useState(false)\n  return (\n    <div role="region" aria-label="Schedule" tabIndex={0} style={{ maxHeight: 136, overflow: \'auto\' }}>\n      <Popover>\n        <Popover.Trigger>\n          <Button disabled={booked}>Meeting details</Button>\n        </Popover.Trigger>\n        <Popover.Content label="Meeting">\n          <Popover.Close>\n            <Button onClick={() => setBooked(true)}>Book meeting</Button>\n          </Popover.Close>\n        </Popover.Content>\n      </Popover>\n      <Button onClick={() => setBooked(false)}>Reset example</Button>\n      {slots.map(time => <p key={time}>{time}</p>)}\n    </div>\n  )\n}',
  }),
  nested: guide.state({
    title: { ru: 'Вложенные панели', en: 'Nested panels' },
    description:
      'Give each panel a distinct accessible name. Escape closes the innermost panel and returns focus to its trigger.',
    example:
      '<Popover>\n  <Popover.Trigger>\n    <Button>Meeting details</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Meeting details">\n    North meeting room\n    <Popover>\n      <Popover.Trigger>\n        <Button>Directions</Button>\n      </Popover.Trigger>\n      <Popover.Content label="Directions" side="right">\n        Third floor, opposite the elevator.\n      </Popover.Content>\n    </Popover>\n  </Popover.Content>\n</Popover>',
  }),
} satisfies DocsStates

export const api = uiPages.Popover
