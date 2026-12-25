import { mergeConfig } from 'vite'
import { consumerSource } from '../tools/docs/consumerSource.ts'
import { provideGuides } from '../tools/docs/storybookMdx.ts'
import { publicEntries } from '../tools/build/publicEntries.ts'
import type { StorybookConfig } from '@storybook/react-vite'
import tailwindcss from '@tailwindcss/vite'

// ADR 0117 §8. Local development opens one product. Tests and publishing use their own catalogs.
const uiComponents = [
  'Button',
  'IconButton',
  'TextLink',
  'Bubble',
  'Tag',
  'Tooltip',
  'Checkbox',
  'CheckboxGroup',
  'RadioGroup',
  'Switch',
  'Segments',
  'SegmentedLinks',
  'ListBox',
  'Form',
  'Field',
  'TextField',
  'TextArea',
  'PhoneField',
  'NumberField',
  'DecimalField',
  'Select',
  'Combobox',
  'SelectTrigger',
  'TimeField',
  'Calendar',
  'DateField',
  'DateTimeField',
  'DateRangeField',
  'DateTimeRangeField',
  'Popover',
  'Menu',
  'ListItem',
  'NavigationItem',
  'PanelStack',
  'Alert',
  'Stub',
  'Skeleton',
  'Spinner',
]

function brandDirs(root: string) {
  return ['storybook', 'favicon'].map(name => ({
    from: root + '/brand/' + name,
    to: '/brand/' + name,
  }))
}
const config = {
  addons: [
    '@storybook/addon-docs',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    'storybook-addon-pseudo-states',
  ],
  // Порядок дерева: песочница всех фич, ядро, фичи, служебные разделы; внутри раздела —
  // порядок экспортов файла. Storybook 11 сортирует индекс отсюда, а не из preview.
  storySorts: [
    {
      order: [
        'Quarelle',
        [
          'DataGrid',
          [
            'Playground',
            'Core',
            'Data loading',
            'Columns',
            'Rows',
            'Cells',
            'Filtering',
            'Export',
            'Panels',
            'Accessibility',
            'Plugin API',
          ],
          'Customization',
          'UI Kit',
          [
            'Standards',
            [
              'Geometry',
              'Rounding',
              'Typography',
              'Color',
              'Elevation',
              'Iconography',
              'Illustrations',
              'States',
              'Interaction',
              'Accessibility',
              'Overflow',
              'Content',
              'Composition',
              'Dependencies',
              'Async states',
              'Motion',
            ],
            'Patterns',
            [
              'Fields',
              'Actions',
              'Selection',
              'Collections',
              'Overlays',
              'Navigation',
              'Feedback',
              'Forms',
              'Long-running tasks',
            ],
            ...uiComponents,
          ],
          'Grid UI',
          [
            'SearchField',
            'ToolbarButton',
            'SortButton',
            'PinButton',
            'GroupButton',
            'ExpandButton',
            'StatusIcon',
            'Question',
            'CellIssue',
            'LoadMoreError',
            'StatusBarCount',
            'ToolbarSkeleton',
            'LinearProgress',
            'TreeLines',
            'ResizeHandler',
            'DragHandle',
            'DragCloud',
            'SelectionHandle',
            'Popup',
            ['Entry', 'MenuItems', 'HandleMenuPopup', 'Assembled'],
          ],
        ],
      ],
    },
  ],
  framework: {
    name: '@storybook/react-vite',
    // Истории, как и тесты, — в StrictMode (ADR 0091, ADR 0093 VR1).
    options: { strictMode: true },
  },
  // Бренд — единый источник brand/ в корне: Storybook раздаёт только логотип и фавикон.
  staticDirs: brandDirs('../../..'),
  // Tailwind — только мост токенов палитры историй: библиотека его не собирает (ADR 0003).
  viteFinal: config =>
    mergeConfig(config, {
      resolve: { alias: publicEntries },
      // On Windows, watching cached builds can open hundreds of thousands of handles.
      server: {
        watch: {
          ignored: [
            '**/.nx/**',
            '**/tmp/**',
            '**/.vitest-attachments/**',
            '**/performance-results/**',
            '**/storybook-static/**',
            '**/apps/*/dist/**',
          ],
        },
      },
      plugins: [tailwindcss()],
    }),
  managerHead: head => `${head}
    <link rel="icon" type="image/svg+xml" href="brand/favicon/favicon.svg" />
    <link rel="icon" sizes="48x48" href="brand/favicon/favicon.ico" />`,
} satisfies Omit<StorybookConfig, 'stories'>

export function appCatalog(docs: string[], grid = false): StorybookConfig {
  const chromatic = process.env.STORYBOOK_TARGET === 'chromatic'
  const pattern = chromatic
    ? '!(*.dev)'
    : grid
      ? '!(*.dev|*.vr|UI.*)'
      : '!(*.dev|*.vr)'
  const mcp = process.env.STORYBOOK_TARGET === 'dev' && !process.env.VITEST
  return {
    ...config,
    ...(grid ? { typescript: { docgenTsconfig: '../tsconfig.json' } } : {}),
    ...(mcp ? { experimental_storyDocsProvider: consumerSource } : {}),
    ...(mcp && !grid ? { services: provideGuides } : {}),
    addons: mcp
      ? [
          ...config.addons,
          {
            name: '@storybook/addon-mcp',
            options: { toolsets: { test: false } },
          },
        ]
      : config.addons,
    stories: process.env.VITEST
      ? ['../stories/**/*.stories.@(ts|tsx)']
      : [...docs, '../stories/**/' + pattern + '.stories.@(ts|tsx)'],
  }
}
