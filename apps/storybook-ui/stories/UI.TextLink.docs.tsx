import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'

const organization = 'https://opensource.org'
const href = organization + '/license/mit'
const article = (before: string, after: string) => (
  <Source
    language="tsx"
    code={`import { TextLink } from '@quarelle/ui'

export function LicenseNote() {
  return (
    <p>
      ${before}{' '}
      <TextLink
        href="${href}"
        target="_blank"
        rel="noopener"
      >
        MIT
      </TextLink>${after}
    </p>
  )
}`}
  />
)

const footer = (
  issue: string,
  label: string,
  name: string,
) => `<nav aria-label="${name}">
  <TextLink
    variant="muted"
    href="${organization}/licenses"
    target="_blank"
    rel="noopener"
  >
    ${issue}
  </TextLink>
  <TextLink
    variant="muted"
    href="${href}"
    target="_blank"
    rel="noopener"
  >
    ${label}
  </TextLink>
</nav>`

const focus = (label: string) => `<>
  <TextLink href="${organization}" target="_blank" rel="noopener">
    Open Source Initiative
  </TextLink>
  <TextLink
    variant="muted"
    href="${href}"
    target="_blank"
    rel="noopener"
  >
    ${label}
  </TextLink>
</>`

const variantCode = (label1: string) => (
  <Source
    language="tsx"
    code={`<>
  <TextLink href="https://opensource.org/license/mit" target="_blank" rel="noopener">${label1}</TextLink>
  <TextLink variant="muted" href="https://opensource.org/license/mit" target="_blank" rel="noopener">${label1}</TextLink>
</>`}
  />
)

export const textLinkDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Текстовая ссылка позволяет перейти из текста к связанной странице, документу или разделу.',
    en: 'A text link takes readers from a passage to a related page, document or section.',
  },
  example: {
    ru: article('Программа распространяется по лицензии', '.'),
    en: article('The software is available under the', "{' '}license."),
  },
  muted: { ru: 'Группа ссылок', en: 'Grouped links' },
  footer: {
    ru: 'Объединяйте ссылки с общей задачей в `nav` и дайте группе доступное имя. Подпись каждой ссылки должна объяснять, куда она ведёт.',
    en: 'Group related links in a `nav` with an accessible name. Each link label should identify its destination.',
  },
  footerExample: {
    ru: (
      <Source
        language="tsx"
        code={footer('Все лицензии', 'Лицензия MIT', 'Лицензии')}
      />
    ),
    en: (
      <Source
        language="tsx"
        code={footer('All licenses', 'MIT License', 'Licenses')}
      />
    ),
  },
  variantCode: {
    ru: variantCode('Лицензия MIT'),
    en: variantCode('MIT License'),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Default выделяет ссылку среди обычного текста. Muted подходит для ссылок, которые легко распознать по расположению, например в навигационном блоке.',
    en: 'Default makes a link stand out within a sentence. Muted works when the layout already identifies links, as in a navigation group.',
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  overflow: {
    title: { ru: 'Длинное название и адрес', en: 'Long link text and URLs' },
    description: {
      ru: 'Сохраняйте название ссылки целиком. В узком абзаце оно переносится по словам. Если адрес или имя файла шире строки, перенос возможен и внутри него. При переходе по Tab подчёркиваются все строки одной ссылки.',
      en: 'Keep the full link text visible. In a narrow paragraph, it wraps between words. A URL or file name wider than the line can also break within a word. Tabbing to the link underlines all its lines.',
    },
    example: {
      ru: `<p>
  См.{' '}
  <TextLink href="https://opensource.org/license/mit">
    условия использования программы по лицензии MIT
  </TextLink>.
</p>`,
      en: `<p>
  See the{' '}
  <TextLink href="https://opensource.org/license/mit">
    terms of use for software under the MIT License
  </TextLink>.
</p>`,
    },
  },
  focus: {
    title: {
      ru: 'Наведение и фокус с клавиатуры',
      en: 'Hover and keyboard focus',
    },
    description: {
      ru: 'При наведении меняется цвет ссылки. При уменьшенном движении цвет меняется сразу. Tab и Shift+Tab перемещают фокус между ссылками. Ссылка в фокусе подчёркнута линией толщиной 2 px с отступом 3 px. Enter открывает ссылку. Если переход откроет новую вкладку, предупредите об этом в подписи.',
      en: 'Hover changes the link color, instantly with reduced motion. Tab and Shift+Tab move focus between links. A focused link has a 2 px underline with a 3 px offset. Enter follows the link. If it opens a new tab, say so in the label.',
    },
    example: {
      ru: focus('Лицензия MIT (в новой вкладке)'),
      en: focus('MIT License (opens in a new tab)'),
    },
  },
} satisfies DocsStates

export const api = {
  TextLink: {
    children: ['Текст ссылки.', 'Link text.'],
    ...field.link,
    variant: [
      'Определяет заметность ссылки в тексте.',
      'Controls link emphasis in surrounding text.',
      "'default'",
    ],
  },
} satisfies ApiSections
