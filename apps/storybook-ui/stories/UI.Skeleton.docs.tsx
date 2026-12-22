import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const skeletonDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Skeleton занимает место содержимого во время первой загрузки, чтобы соседние элементы не сдвигались при появлении данных.',
    en: 'Skeleton reserves space during the initial load so nearby elements stay in place when content appears.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={"import { Skeleton } from '@quarelle/ui'\n\n<Skeleton />"}
      />
    ),
    en: (
      <Source
        language="tsx"
        code={"import { Skeleton } from '@quarelle/ui'\n\n<Skeleton />"}
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Повторите силуэт будущего элемента. Для строки текста подойдёт скруглённая полоска, для изображения с прямыми углами — прямоугольник, для круглого аватара — круг. Если на экране много движущихся элементов, волну можно отключить.',
    en: 'Match the shape of the expected content. Use a rounded bar for text, a rectangle for a square-cornered image, or a circle for a round avatar. Turn off the wave to reduce motion in a busy view.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<Skeleton width={92} height={32} />\n<Skeleton shape="rectangle" width={92} height={32} />\n<Skeleton shape="circle" width={32} animation={false} />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          '<Skeleton width={92} height={32} />\n<Skeleton shape="rectangle" width={92} height={32} />\n<Skeleton shape="circle" width={32} animation={false} />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  content: {
    title: {
      ru: 'Замена заглушки содержимым',
      en: 'Replacing the placeholder',
    },
    description: {
      ru: 'Сохраните размеры аватара и высоту строк в обоих состояниях. Отметьте загрузку на общем контейнере с помощью aria-busy. Отдельные фигуры скрыты от скринридера.',
      en: 'Keep the avatar size and line heights the same in both states. Set aria-busy on the container. Individual shapes are hidden from screen readers.',
    },
    example: {
      ru: "import { Skeleton } from '@quarelle/ui'\n\ntype Profile = { initials: string; name: string; position: string }\n\nfunction ProfileRow({ profile }: { profile?: Profile }) {\n  const line = { display: 'flex', alignItems: 'center', height: 20 }\n\n  return (\n    <div aria-busy={!profile} style={{ display: 'flex', gap: 12 }}>\n      {profile ? (\n        <span aria-hidden style={{ width: 40, height: 40, display: 'grid', placeItems: 'center' }}>\n          {profile.initials}\n        </span>\n      ) : (\n        <Skeleton shape=\"circle\" width={40} />\n      )}\n      <div>\n        <div style={line}>{profile ? profile.name : <Skeleton width={64} />}</div>\n        <div style={line}>{profile ? profile.position : <Skeleton width={152} />}</div>\n      </div>\n    </div>\n  )\n}",
      en: "import { Skeleton } from '@quarelle/ui'\n\ntype Profile = { initials: string; name: string; position: string }\n\nfunction ProfileRow({ profile }: { profile?: Profile }) {\n  const line = { display: 'flex', alignItems: 'center', height: 20 }\n\n  return (\n    <div aria-busy={!profile} style={{ display: 'flex', gap: 12 }}>\n      {profile ? (\n        <span aria-hidden style={{ width: 40, height: 40, display: 'grid', placeItems: 'center' }}>\n          {profile.initials}\n        </span>\n      ) : (\n        <Skeleton shape=\"circle\" width={40} />\n      )}\n      <div>\n        <div style={line}>{profile ? profile.name : <Skeleton width={64} />}</div>\n        <div style={line}>{profile ? profile.position : <Skeleton width={108} />}</div>\n      </div>\n    </div>\n  )\n}",
    },
  },
} satisfies DocsStates
export const api = {
  Skeleton: {
    shape: [
      'Форма. По умолчанию rounded со скруглением темы. У rectangle углы прямые, circle рисует круг.',
      'Defaults to rounded with the theme radius. Use rectangle for square corners or circle for a disc.',
    ],
    width: [
      'Ширина в пикселях или CSS-значение. По умолчанию 100%. У круга задаёт диаметр.',
      'Width in pixels or a CSS value. Defaults to 100%. Sets the circle diameter.',
    ],
    height: [
      'Высота в пикселях или CSS-значение. По умолчанию 14 px в стандартной теме. У круга задаёт диаметр, если width не указан.',
      'Height in pixels or a CSS value. Defaults to 14 px in the standard theme. Sets the circle diameter when width is omitted.',
    ],
    animation: [
      'По умолчанию wave. Передайте false для статичной заглушки.',
      'Defaults to wave. Pass false for a static placeholder.',
    ],
    className: ['Дополнительный CSS-класс.', 'Additional CSS class.'],
    style: [
      'Встроенные стили имеют приоритет над размерами из пропсов.',
      'Inline styles override the size props.',
    ],
  },
} satisfies ApiSections
