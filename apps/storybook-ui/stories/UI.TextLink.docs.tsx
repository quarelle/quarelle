import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/TextLink.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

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
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A text link takes readers from a passage to a related page, document or section.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: article('The software is available under the', "{' '}license."),
  },
  muted: { ru: 'Группа ссылок', en: 'Grouped links' },
  footer: {
    ru: guide.description('Группа ссылок'),
    en: 'Group related links in a `nav` with an accessible name. Each link label should identify its destination.',
  },
  footerExample: {
    ru: <Source language="tsx" code={guide.example('Группа ссылок')} />,
    en: (
      <Source
        language="tsx"
        code={footer('All licenses', 'MIT License', 'Licenses')}
      />
    ),
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode('MIT License'),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Default makes a link stand out within a sentence. Muted works when the layout already identifies links, as in a navigation group.',
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  overflow: guide.state({
    title: { ru: 'Длинное название и адрес', en: 'Long link text and URLs' },
    description:
      'Keep the full link text visible. In a narrow paragraph, it wraps between words. A URL or file name wider than the line can also break within a word. Tabbing to the link underlines all its lines.',
    example: `<p>
  See the{' '}
  <TextLink href="https://opensource.org/license/mit">
    terms of use for software under the MIT License
  </TextLink>.
</p>`,
  }),
  focus: guide.state({
    title: {
      ru: 'Наведение и фокус с клавиатуры',
      en: 'Hover and keyboard focus',
    },
    description:
      'Hover changes the link color, instantly with reduced motion. Tab and Shift+Tab move focus between links. A focused link has a 2 px underline with a 3 px offset. Enter follows the link. If it opens a new tab, say so in the label.',
    example: focus('MIT License (opens in a new tab)'),
  }),
} satisfies DocsStates

export const api = uiPages.TextLink
