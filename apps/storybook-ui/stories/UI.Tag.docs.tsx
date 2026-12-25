import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Tag.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const tagDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Tag displays an individual value, and TagGroup presents a collection whose items can be removed.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={"import { Tag } from '@quarelle/ui'\n\n<Tag>Moscow</Tag>"}
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'A static tag displays a label. Add a remove action when users can discard the value.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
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
  removal: guide.state({
    title: { ru: 'Удаление из группы', en: 'Removing a tag' },
    description:
      'The group passes the tag key to `onRemove`. When the app removes it from `items`, the tag fades out and the others move into place. Focus moves immediately. With reduced motion, the final layout appears right away.',
    example:
      "import { useState } from 'react'\nimport { TagGroup } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouses() {\n  const [warehouses, setWarehouses] = useState(options)\n\n  function removeWarehouse(value: string) {\n    setWarehouses(items => items.filter(item => item.value !== value))\n  }\n\n  return (\n    <TagGroup\n      label=\"Warehouses\"\n      items={warehouses}\n      onRemove={removeWarehouse}\n    />\n  )\n}",
  }),
  fixed: guide.state({
    title: { ru: 'Закреплённые теги', en: 'Fixed tags' },
    description:
      'Set `removable: false` to keep the main warehouse in the list. Its tag has no remove button. Other warehouses can still be removed.',
    example:
      '<TagGroup\n  label="Warehouses"\n  items={warehouses.map(item => ({\n    ...item,\n    removable: item.value !== \'msk\',\n  }))}\n  onRemove={removeWarehouse}\n/>',
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись', en: 'Long labels' },
    description:
      'Tags wrap as a unit. Labels wider than the container end in an ellipsis. Hover or use the keyboard to read the full name. A standalone tag without a remove button receives Tab focus only when its label is clipped. If a tag in a group becomes fixed while its button has focus, focus moves to its clipped label. Once the full label fits, focus moves to a neighboring item.',
    example:
      '<div style={{ maxWidth: 240 }}>\n  <Tag>Central distribution warehouse for the Moscow region</Tag>\n</div>',
  }),
  keyboard: guide.state({
    title: { ru: 'Клавиатура', en: 'Keyboard' },
    description:
      'Tab enters the group once. Left and Right move between remove buttons and clipped labels on fixed tags. Fully visible fixed labels are skipped. Escape closes the tooltip. Enter, Delete and Backspace on a remove button remove one tag per press. Focus moves only after the collection changes. After removal, focus follows the next surviving button in the original order, then the previous one. With no buttons left, focus moves to a clipped label or the group itself.',
    example:
      '<TagGroup\n  label="Warehouses"\n  items={warehouses}\n  onRemove={removeWarehouse}\n/>',
  }),
} satisfies DocsStates

export const api = uiPages.Tag
