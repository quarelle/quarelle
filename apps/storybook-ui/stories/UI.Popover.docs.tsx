import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'

export const popoverDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Popover открывает рядом с кнопкой панель с дополнительными сведениями или действиями.',
    en: 'Popover opens a panel next to a button for additional information or actions.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { Button, Popover } from \'@quarelle/ui\'\n\n<Popover>\n  <Popover.Trigger>\n    <Button>Детали встречи</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Детали встречи">\n    Переговорная «Север» · 14:30 – 15:00\n  </Popover.Content>\n</Popover>'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { Button, Popover } from \'@quarelle/ui\'\n\n<Popover>\n  <Popover.Trigger>\n    <Button>Meeting details</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Meeting details">\n    North meeting room · 14:30 – 15:00\n  </Popover.Content>\n</Popover>'
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Размещайте Header, Body и Footer непосредственно в Content. Заголовок задаёт доступное имя панели. Если видимого текста заголовка нет, укажите label. При смене Header и Footer поле в Body сохраняет ввод и фокус.',
    en: 'Place Header, Body and Footer directly inside Content. The title names the panel. Provide label when there is no visible title text. Changing Header and Footer preserves input and focus in Body.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<Popover>\n  <Popover.Trigger>\n    <Button>Детали встречи</Button>\n  </Popover.Trigger>\n  <Popover.Content>\n    <Popover.Header>Переговорная «Север»</Popover.Header>\n    <Popover.Body>14:30 – 15:00</Popover.Body>\n    <Popover.Footer>\n      <Popover.Close>\n        <Button>Закрыть</Button>\n      </Popover.Close>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>'
        }
      />
    ),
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
  placement: {
    title: { ru: 'Положение панели', en: 'Placement' },
    description: {
      ru: 'Выберите сторону и выравнивание относительно кнопки. У края окна панель может сменить сторону.',
      en: 'Choose the preferred side and alignment. The panel can flip near a window edge.',
    },
    example: {
      ru: '<Popover>\n  <Popover.Trigger>\n    <Button>Детали встречи</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Детали встречи" side="right" align="center">\n    Переговорная «Север»\n  </Popover.Content>\n</Popover>',
      en: '<Popover>\n  <Popover.Trigger>\n    <Button>Meeting details</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Meeting details" side="right" align="center">\n    North meeting room\n  </Popover.Content>\n</Popover>',
    },
  },
  controlled: {
    title: { ru: 'Управление извне', en: 'Controlled visibility' },
    description: {
      ru: 'Передайте open и обновляйте его в onOpenChange. Так приложение сможет закрыть панель и после собственного действия.',
      en: 'Pass open and update it in onOpenChange so the application can also close the panel after an action.',
    },
    example: {
      ru: 'const [open, setOpen] = useState(false)\n\n<Popover open={open} onOpenChange={setOpen}>\n  <Popover.Trigger>\n    <Button>Детали встречи</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Детали встречи">\n    <Popover.Body>Переговорная «Север»</Popover.Body>\n    <Popover.Footer>\n      <Button onClick={() => setOpen(false)}>Закрыть</Button>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>',
      en: 'const [open, setOpen] = useState(false)\n\n<Popover open={open} onOpenChange={setOpen}>\n  <Popover.Trigger>\n    <Button>Meeting details</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Meeting details">\n    <Popover.Body>North meeting room</Popover.Body>\n    <Popover.Footer>\n      <Button onClick={() => setOpen(false)}>Close</Button>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>',
    },
  },
  sizing: {
    title: { ru: 'Размеры и прокрутка', en: 'Size and scrolling' },
    description: {
      ru: 'Ширину можно задать по содержимому, по кнопке или в пикселях. Высоту ограничивают maxHeight, тема и свободное место в окне. При достижении самого строгого предела прокручивается Body. Если для заголовка, одной строки и кнопок не хватает места, прокручивается вся панель.',
      en: 'Fit the content, match the button or set a pixel width. Body scrolls at the smallest of maxHeight, the theme limit and the available space. The whole panel can scroll when the title, one row and actions cannot fit together.',
    },
    example: {
      ru: '<Popover>\n  <Popover.Trigger>\n    <Button>Расписание</Button>\n  </Popover.Trigger>\n  <Popover.Content width="trigger" maxHeight={184}>\n    <Popover.Header>Свободное время</Popover.Header>\n    <Popover.Body>\n      {times.map(time => <div key={time}>{time}</div>)}\n    </Popover.Body>\n    <Popover.Footer>\n      <Popover.Close>\n        <Button>Закрыть</Button>\n      </Popover.Close>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>',
      en: '<Popover>\n  <Popover.Trigger>\n    <Button>Schedule</Button>\n  </Popover.Trigger>\n  <Popover.Content width="trigger" maxHeight={184}>\n    <Popover.Header>Available times</Popover.Header>\n    <Popover.Body>\n      {times.map(time => <div key={time}>{time}</div>)}\n    </Popover.Body>\n    <Popover.Footer>\n      <Popover.Close>\n        <Button>Close</Button>\n      </Popover.Close>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>',
    },
  },
  longLabel: {
    title: { ru: 'Длинный заголовок и действия', en: 'Long title and actions' },
    description: {
      ru: 'Заголовок переносится на несколько строк. Если действия не помещаются рядом, кнопки встают друг под другом. Подпись переносится внутри кнопки, когда ей тесно даже на отдельной строке.',
      en: 'The title wraps. When the actions no longer fit side by side, the buttons stack. A button label wraps only if it cannot fit on a line of its own.',
    },
    example: {
      ru: '<Popover.Content width={220} maxHeight={240}>\n  <Popover.Header>\n    Изменить название еженедельной встречи команды\n  </Popover.Header>\n  <Popover.Body>\n    <TextField label="Название" value={draft} onValueChange={setDraft} />\n  </Popover.Body>\n  <Popover.Footer>\n    <Popover.Close>\n      <Button variant="ghost">Отменить изменения</Button>\n    </Popover.Close>\n    <Button onClick={save}>Сохранить для всех будущих встреч</Button>\n  </Popover.Footer>\n</Popover.Content>',
      en: '<Popover.Content width={220} maxHeight={240}>\n  <Popover.Header>\n    Rename the weekly meeting for the entire team\n  </Popover.Header>\n  <Popover.Body>\n    <TextField label="Name" value={draft} onValueChange={setDraft} />\n  </Popover.Body>\n  <Popover.Footer>\n    <Popover.Close>\n      <Button variant="ghost">Discard changes</Button>\n    </Popover.Close>\n    <Button onClick={save}>Save for all upcoming meetings</Button>\n  </Popover.Footer>\n</Popover.Content>',
    },
  },
  form: {
    title: { ru: 'Форма в панели', en: 'Form actions' },
    description: {
      ru: 'Поместите поля в Body, а кнопки в Footer. В этом примере «Сохранить» меняет название встречи. «Отменить» закрывает панель без сохранения. Если название изменено и фокус в поле, первое нажатие Escape отменяет правку, второе закрывает панель.',
      en: 'Place fields in Body and actions in Footer. In this example Save updates the meeting name. Cancel dismisses the panel without saving. While editing the name, press Escape once to revert the edit and again to close the panel.',
    },
    example: {
      ru: '<Popover open={open} onOpenChange={handleOpenChange}>\n  <Popover.Trigger>\n    <Button>Изменить встречу</Button>\n  </Popover.Trigger>\n  <Popover.Content width={280}>\n    <Popover.Header>Изменить встречу</Popover.Header>\n    <Popover.Body>\n      <TextField label="Название встречи" value={draft} onValueChange={setDraft} />\n    </Popover.Body>\n    <Popover.Footer>\n      <Popover.Close>\n        <Button variant="ghost">Отменить</Button>\n      </Popover.Close>\n      <Button disabled={!draft.trim()} onClick={save}>Сохранить</Button>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>',
      en: '<Popover open={open} onOpenChange={handleOpenChange}>\n  <Popover.Trigger>\n    <Button>Edit meeting</Button>\n  </Popover.Trigger>\n  <Popover.Content width={280}>\n    <Popover.Header>Edit meeting</Popover.Header>\n    <Popover.Body>\n      <TextField label="Meeting name" value={draft} onValueChange={setDraft} />\n    </Popover.Body>\n    <Popover.Footer>\n      <Popover.Close>\n        <Button variant="ghost">Cancel</Button>\n      </Popover.Close>\n      <Button disabled={!draft.trim()} onClick={save}>Save</Button>\n    </Popover.Footer>\n  </Popover.Content>\n</Popover>',
    },
  },
  focusReturn: {
    title: { ru: 'Возврат фокуса', en: 'Focus return' },
    description: {
      ru: 'Откройте детали встречи и прокрутите расписание. Когда кнопка полностью скроется, панель закроется, а фокус из неё перейдёт в расписание. Вернитесь к началу и назначьте встречу. Кнопка открытия станет недоступной, поэтому фокус перейдёт на «Сбросить пример».',
      en: 'Open the meeting details and scroll the schedule. When the trigger leaves view, the panel closes and focus moves from the panel to the schedule. Scroll back and book the meeting. The trigger becomes disabled, so focus moves to Reset example.',
    },
    example: {
      ru: 'function Booking({ slots }: { slots: string[] }) {\n  const [booked, setBooked] = useState(false)\n  return (\n    <div role="region" aria-label="Расписание" tabIndex={0} style={{ maxHeight: 136, overflow: \'auto\' }}>\n      <Popover>\n        <Popover.Trigger>\n          <Button disabled={booked}>Детали встречи</Button>\n        </Popover.Trigger>\n        <Popover.Content label="Встреча">\n          <Popover.Close>\n            <Button onClick={() => setBooked(true)}>Назначить встречу</Button>\n          </Popover.Close>\n        </Popover.Content>\n      </Popover>\n      <Button onClick={() => setBooked(false)}>Сбросить пример</Button>\n      {slots.map(time => <p key={time}>{time}</p>)}\n    </div>\n  )\n}',
      en: 'function Booking({ slots }: { slots: string[] }) {\n  const [booked, setBooked] = useState(false)\n  return (\n    <div role="region" aria-label="Schedule" tabIndex={0} style={{ maxHeight: 136, overflow: \'auto\' }}>\n      <Popover>\n        <Popover.Trigger>\n          <Button disabled={booked}>Meeting details</Button>\n        </Popover.Trigger>\n        <Popover.Content label="Meeting">\n          <Popover.Close>\n            <Button onClick={() => setBooked(true)}>Book meeting</Button>\n          </Popover.Close>\n        </Popover.Content>\n      </Popover>\n      <Button onClick={() => setBooked(false)}>Reset example</Button>\n      {slots.map(time => <p key={time}>{time}</p>)}\n    </div>\n  )\n}',
    },
  },
  nested: {
    title: { ru: 'Вложенные панели', en: 'Nested panels' },
    description: {
      ru: 'Задайте каждой панели своё доступное имя. Escape закрывает ближайшую панель и возвращает фокус на открывшую её кнопку.',
      en: 'Give each panel a distinct accessible name. Escape closes the innermost panel and returns focus to its trigger.',
    },
    example: {
      ru: '<Popover>\n  <Popover.Trigger>\n    <Button>Детали встречи</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Детали встречи">\n    Переговорная «Север»\n    <Popover>\n      <Popover.Trigger>\n        <Button>Как пройти</Button>\n      </Popover.Trigger>\n      <Popover.Content label="Как пройти" side="right">\n        Третий этаж, напротив лифта.\n      </Popover.Content>\n    </Popover>\n  </Popover.Content>\n</Popover>',
      en: '<Popover>\n  <Popover.Trigger>\n    <Button>Meeting details</Button>\n  </Popover.Trigger>\n  <Popover.Content label="Meeting details">\n    North meeting room\n    <Popover>\n      <Popover.Trigger>\n        <Button>Directions</Button>\n      </Popover.Trigger>\n      <Popover.Content label="Directions" side="right">\n        Third floor, opposite the elevator.\n      </Popover.Content>\n    </Popover>\n  </Popover.Content>\n</Popover>',
    },
  },
} satisfies DocsStates
export const api = {
  Popover: {
    children: ['Кнопка и панель', 'Trigger and panel'],
    open: ['Управляемая видимость', 'Controlled visibility'],
    defaultOpen: ['Открыть при первом показе', 'Initially open', 'false'],
    onOpenChange: [
      'Запрос на открытие или закрытие',
      'Called when opening or closing is requested',
    ],
  },
  PopoverTrigger: { children: ['Одна кнопка открытия', 'One trigger button'] },
  PopoverContent: {
    label: [
      'Обязательно без текстового заголовка. Имеет приоритет над заголовком.',
      'Required without a text title. Overrides the visible title.',
    ],
    children: ['Содержимое панели', 'Panel content'],
    side: ['Предпочтительная сторона', 'Preferred side', 'bottom'],
    align: [
      'Выравнивание относительно кнопки',
      'Alignment relative to the trigger',
      'start',
    ],
    width: [
      'Ширина по содержимому, по кнопке или в пикселях',
      'Fit content, match the trigger or set a pixel width',
      'content',
    ],
    maxHeight: [
      'Максимальная высота с отступами в пикселях. Учитывает ограничения темы и окна.',
      'Outer height limit in pixels, subject to theme and viewport limits',
    ],
  },
  PopoverHeader: {
    children: ['Видимый заголовок панели', 'Visible panel title'],
  },
  PopoverBody: {
    children: ['Прокручиваемое содержимое', 'Scrollable content'],
  },
  PopoverFooter: {
    children: ['Действия под содержимым', 'Actions below the content'],
  },
  PopoverClose: { children: ['Одна кнопка закрытия', 'One close button'] },
} satisfies ApiSections
