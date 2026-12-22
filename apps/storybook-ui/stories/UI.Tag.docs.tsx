import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const tagDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Tag показывает отдельное значение, а TagGroup объединяет несколько значений в набор, из которого можно удалять элементы.',
    en: 'Tag displays an individual value, and TagGroup presents a collection whose items can be removed.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={"import { Tag } from '@quarelle/ui'\n\n<Tag>Москва</Tag>"}
      />
    ),
    en: (
      <Source
        language="tsx"
        code={"import { Tag } from '@quarelle/ui'\n\n<Tag>Moscow</Tag>"}
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'У информационного тега есть только подпись. Для значения, которое пользователь может убрать, добавьте действие удаления.',
    en: 'A static tag displays a label. Add a remove action when users can discard the value.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Tag } from '@quarelle/ui'\n\nfunction Warehouse() {\n  const [visible, setVisible] = useState(true)\n\n  return visible ? (\n    <Tag removeLabel=\"Удалить\" onRemove={() => setVisible(false)}>\n      Москва\n    </Tag>\n  ) : null\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Tag } from '@quarelle/ui'\n\nfunction Warehouse() {\n  const [visible, setVisible] = useState(true)\n\n  return visible ? (\n    <Tag onRemove={() => setVisible(false)}>\n      Moscow\n    </Tag>\n  ) : null\n}"
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  removal: {
    title: { ru: 'Удаление из группы', en: 'Removing a tag' },
    description: {
      ru: 'Группа передаёт ключ тега в `onRemove`. Когда приложение убирает его из `items`, тег плавно исчезает, а остальные занимают освободившееся место. Фокус переходит сразу. При уменьшенном движении группа сразу показывает итоговую раскладку.',
      en: 'The group passes the tag key to `onRemove`. When the app removes it from `items`, the tag fades out and the others move into place. Focus moves immediately. With reduced motion, the final layout appears right away.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TagGroup } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Москва' },\n  { value: 'kzn', label: 'Казань' },\n  { value: 'oms', label: 'Омск' },\n]\n\nfunction Warehouses() {\n  const [warehouses, setWarehouses] = useState(options)\n\n  function removeWarehouse(value: string) {\n    setWarehouses(items => items.filter(item => item.value !== value))\n  }\n\n  return (\n    <TagGroup\n      label=\"Склады\"\n      removeLabel=\"Удалить\"\n      items={warehouses}\n      onRemove={removeWarehouse}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TagGroup } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouses() {\n  const [warehouses, setWarehouses] = useState(options)\n\n  function removeWarehouse(value: string) {\n    setWarehouses(items => items.filter(item => item.value !== value))\n  }\n\n  return (\n    <TagGroup\n      label=\"Warehouses\"\n      items={warehouses}\n      onRemove={removeWarehouse}\n    />\n  )\n}",
    },
  },
  fixed: {
    title: { ru: 'Закреплённые теги', en: 'Fixed tags' },
    description: {
      ru: 'Если основной склад должен оставаться в списке, задайте ему `removable: false`. У него не будет кнопки удаления. Остальные склады можно убрать.',
      en: 'Set `removable: false` to keep the main warehouse in the list. Its tag has no remove button. Other warehouses can still be removed.',
    },
    example: {
      ru: '<TagGroup\n  label="Склады" removeLabel="Удалить"\n  items={warehouses.map(item => ({\n    ...item,\n    removable: item.value !== \'msk\',\n  }))}\n  onRemove={removeWarehouse}\n/>',
      en: '<TagGroup\n  label="Warehouses"\n  items={warehouses.map(item => ({\n    ...item,\n    removable: item.value !== \'msk\',\n  }))}\n  onRemove={removeWarehouse}\n/>',
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись', en: 'Long labels' },
    description: {
      ru: 'Теги переносятся между строками целиком. Если название шире контейнера, подпись сокращается с многоточием. Чтобы прочитать её целиком, наведите указатель или перейдите к тегу с клавиатуры. У отдельного тега без крестика Tab останавливается только на обрезанной подписи. Если в группе закрепить тег, пока фокус на его кнопке, фокус перейдёт на обрезанную подпись этого тега. Когда она помещается целиком, фокус переходит к соседнему элементу.',
      en: 'Tags wrap as a unit. Labels wider than the container end in an ellipsis. Hover or use the keyboard to read the full name. A standalone tag without a remove button receives Tab focus only when its label is clipped. If a tag in a group becomes fixed while its button has focus, focus moves to its clipped label. Once the full label fits, focus moves to a neighboring item.',
    },
    example: {
      ru: '<div style={{ maxWidth: 240 }}>\n  <Tag>Центральный распределительный склад Московской области</Tag>\n</div>',
      en: '<div style={{ maxWidth: 240 }}>\n  <Tag>Central distribution warehouse for the Moscow region</Tag>\n</div>',
    },
  },
  keyboard: {
    title: { ru: 'Клавиатура', en: 'Keyboard' },
    description: {
      ru: 'Tab входит в группу один раз. Стрелки влево и вправо перемещают фокус между кнопками удаления и обрезанными подписями закреплённых тегов. Если подпись видна целиком, стрелки её пропускают. Escape закрывает подсказку. Enter, Delete и Backspace на кнопке удаления убирают один тег за нажатие. Фокус переходит только после изменения набора. После удаления фокус получает следующая сохранившаяся кнопка в прежнем порядке тегов. Если её нет, фокус получает предыдущая. Если кнопок не осталось, фокус получает обрезанная подпись или сама группа.',
      en: 'Tab enters the group once. Left and Right move between remove buttons and clipped labels on fixed tags. Fully visible fixed labels are skipped. Escape closes the tooltip. Enter, Delete and Backspace on a remove button remove one tag per press. Focus moves only after the collection changes. After removal, focus follows the next surviving button in the original order, then the previous one. With no buttons left, focus moves to a clipped label or the group itself.',
    },
    example: {
      ru: '<TagGroup\n  label="Склады" removeLabel="Удалить"\n  items={warehouses}\n  onRemove={removeWarehouse}\n/>',
      en: '<TagGroup\n  label="Warehouses"\n  items={warehouses}\n  onRemove={removeWarehouse}\n/>',
    },
  },
} satisfies DocsStates
const removeLabel = [
  'Начало доступного имени кнопки и подсказки. Затем идёт подпись тега.',
  'Prefix of the accessible name and tooltip, followed by the tag label.',
  "'Remove'",
] as const
export const api = {
  Tag: {
    children: ['Текст тега.', 'Tag text.'],
    onRemove: [
      'Показывает кнопку и обрабатывает запрос на удаление.',
      'Shows a button and handles removal requests.',
    ],
    removeLabel,
  },
  TagGroup: {
    items: ['Теги в порядке отображения.', 'Tags in display order.'],
    label: ['Доступное имя группы.', 'Accessible group name.'],
    onRemove: [
      'Получает ключ удаляемого тега. Без обработчика все теги статичны.',
      'Receives the key to remove. Without this handler all tags are static.',
    ],
    removeLabel,
  },
  TagItem: {
    value: [
      'Уникальный ключ. Строки, числа и логические значения различаются.',
      'Unique key. Strings, numbers and booleans are distinct.',
    ],
    label: ['Текст тега.', 'Tag text.'],
    removable: [
      'Значение false закрепляет тег даже при наличии onRemove.',
      'Set to false to keep a tag fixed even with onRemove.',
      'true',
    ],
  },
} satisfies ApiSections
