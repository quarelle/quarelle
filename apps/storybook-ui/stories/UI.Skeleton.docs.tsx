import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Skeleton.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const skeletonDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Skeleton reserves space during the initial load so nearby elements stay in place when content appears.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={"import { Skeleton } from '@quarelle/ui'\n\n<Skeleton />"}
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Match the shape of the expected content. Use a rounded bar for text, a rectangle for a square-cornered image, or a circle for a round avatar. Turn off the wave to reduce motion in a busy view.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<>\n  <Skeleton width={92} height={32} />\n  <Skeleton shape="rectangle" width={92} height={32} />\n  <Skeleton shape="circle" width={32} animation={false} />\n</>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  content: guide.state({
    title: {
      ru: 'Замена заглушки содержимым',
      en: 'Replacing the placeholder',
    },
    description:
      'Keep the avatar size and line heights the same in both states. Set aria-busy on the container. Individual shapes are hidden from screen readers.',
    example:
      "import { Skeleton } from '@quarelle/ui'\n\ntype Profile = { initials: string; name: string; position: string }\n\nfunction ProfileRow({ profile }: { profile?: Profile }) {\n  const line = { display: 'flex', alignItems: 'center', height: 20 }\n\n  return (\n    <div aria-busy={!profile} style={{ display: 'flex', gap: 12 }}>\n      {profile ? (\n        <span aria-hidden style={{ width: 40, height: 40, display: 'grid', placeItems: 'center' }}>\n          {profile.initials}\n        </span>\n      ) : (\n        <Skeleton shape=\"circle\" width={40} />\n      )}\n      <div>\n        <div style={line}>{profile ? profile.name : <Skeleton width={64} />}</div>\n        <div style={line}>{profile ? profile.position : <Skeleton width={108} />}</div>\n      </div>\n    </div>\n  )\n}",
  }),
} satisfies DocsStates

export const api = uiPages.Skeleton
