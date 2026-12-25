import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ReactNode } from 'react'
import { FileText, Star } from 'lucide-react'
import { expect } from 'storybook/test'
import { IconButton, ListItem } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from './__mocks__/WidthComparison'
import {
  VariantGrid,
  storyCaption,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

function useCopy() {
  return useStoryLocale() === 'ru'
    ? {
        title: 'План проекта',
        detail: 'Обновлён сегодня',
        open: 'Открыт документ',
        star: 'Добавить в избранное',
        unstar: 'Убрать из избранного',
        added: 'Документ в избранном',
        removed: 'Документ убран из избранного',
        plain: 'Текст',
        action: 'Переход',
        more: 'С действиями',
      }
    : {
        title: 'Project plan',
        detail: 'Updated today',
        open: 'Opened document',
        star: 'Add to favorites',
        unstar: 'Remove from favorites',
        added: 'Document added to favorites',
        removed: 'Document removed from favorites',
        plain: 'Text',
        action: 'Open',
        more: 'With actions',
      }
}
type Args = {
  actionable: boolean
  favorite: boolean
  metadata: boolean
  description: boolean
}
function Stack({ children, full }: { children: ReactNode; full?: boolean }) {
  return (
    <div
      style={{
        display: 'grid',
        width: full ? '100%' : 'min(328px,100%)',
        minWidth: 0,
        gap: 8,
      }}
    >
      {children}
    </div>
  )
}
function DocumentItem({
  actionable,
  favorite,
  metadata,
  description,
  title,
}: Args & { title?: string }) {
  const t = useCopy()
  const [saved, setSaved] = useState(false)
  const [result, setResult] = useState('')
  return (
    <Stack full={!!title}>
      <ListItem
        title={title ?? t.title}
        start={metadata ? <FileText size={16} /> : undefined}
        end={metadata ? <time style={storyCaption}>14:30</time> : undefined}
        onAction={
          actionable
            ? () => setResult(t.open + ' · ' + (title ?? t.title))
            : undefined
        }
        actions={
          favorite ? (
            <IconButton
              size="compact"
              shape="square"
              label={saved ? t.unstar : t.star}
              aria-pressed={saved}
              onClick={() => {
                setSaved(!saved)
                setResult(saved ? t.removed : t.added)
              }}
            >
              <Star fill={saved ? 'currentColor' : 'none'} />
            </IconButton>
          ) : undefined
        }
      >
        {description ? t.detail : undefined}
      </ListItem>
      {result && <output style={storyCaption}>{result}</output>}
    </Stack>
  )
}
const defaults = {
  actionable: true,
  favorite: true,
  metadata: true,
  description: true,
}
const meta = {
  title: 'Quarelle/UI Kit/ListItem',
  id: 'tessera-ui-listitem',
  args: defaults,
  argTypes: {
    actionable: { control: 'boolean' },
    favorite: { control: 'boolean' },
    metadata: { control: 'boolean' },
    description: { control: 'boolean' },
  },
  render: (args: Args) => (
    <UiCanvas>
      <DocumentItem {...args} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const ListItemPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'actionable',
    'favorite',
    'metadata',
    'description',
  ),
}
export const ListItemVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const t = useCopy()
    return (
      <UiCanvas>
        <VariantGrid
          rows={[
            {
              label: t.plain,
              cells: [
                <DocumentItem
                  key="text"
                  {...defaults}
                  metadata={false}
                  actionable={false}
                  favorite={false}
                />,
              ],
            },
            {
              label: t.action,
              cells: [
                <DocumentItem key="open" {...defaults} favorite={false} />,
              ],
            },
            {
              label: t.more,
              cells: [<DocumentItem key="actions" {...defaults} />],
            },
          ]}
        />
      </UiCanvas>
    )
  },
}
export const ListItemLongLabel: Story = {
  name: 'Long label',
  parameters: noControls(),
  render: function LongLabel() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <WidthComparison wide={490} limit={256}>
          <DocumentItem
            {...defaults}
            title={
              ru
                ? 'План запуска новой версии приложения'
                : 'Launch plan for the new version of the app'
            }
          />
        </WidthComparison>
      </UiCanvas>
    )
  },
}
export const ListItemActions: Story = {
  name: 'Actions',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <DocumentItem {...defaults} />
    </UiCanvas>
  ),
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    const [open, star] = canvas.getAllByRole('button')
    await expect(open).toHaveAccessibleName()
    await expect(open).toHaveAccessibleDescription()
    await expect(star).toHaveAccessibleName()
    await expect(star).toHaveAttribute('aria-pressed', 'false')
  },
}
