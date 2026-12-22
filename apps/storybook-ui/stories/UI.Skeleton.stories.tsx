import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, Skeleton, type SkeletonProps } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './UI.Skeleton.module.css'

const shapes = ['rounded', 'rectangle', 'circle'] as const
const meta = {
  title: 'Quarelle/UI Kit/Skeleton',
  id: 'tessera-ui-skeleton',
  component: Skeleton,
  args: { shape: 'rounded', animation: 'wave' },
  argTypes: {
    shape: { control: 'inline-radio', options: shapes },
    width: { control: 'text' },
    height: { control: 'text' },
    animation: { control: 'inline-radio', options: ['wave', false] },
  },
  render: (args: SkeletonProps) => (
    <UiCanvas>
      <div className={styles.sample}>
        <Skeleton {...args} />
      </div>
    </UiCanvas>
  ),
} satisfies Meta<typeof Skeleton>
export default meta
type Story = StoryObj<typeof meta>
export const SkeletonPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('shape', 'width', 'height', 'animation'),
}
export const SkeletonVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          columns={ru ? ['С волной', 'Без волны'] : ['Wave', 'Static']}
          rows={shapes.map(shape => ({
            label: shape,
            cells: (['wave', false] as const).map(animation => (
              <Skeleton
                key={String(animation)}
                shape={shape}
                width={shape === 'circle' ? 32 : 92}
                height={32}
                animation={animation}
              />
            )),
          }))}
        />
      </UiCanvas>
    )
  },
}

function Profile() {
  const ru = useStoryLocale() === 'ru'
  const [loading, setLoading] = useState(true)
  return (
    <div className={styles.sample}>
      <div className={styles.profile} aria-busy={loading} aria-live="polite">
        {loading ? (
          <Skeleton shape="circle" width={40} />
        ) : (
          <span aria-hidden className={styles.initials}>
            {ru ? 'АК' : 'AK'}
          </span>
        )}
        <div className={styles.lines}>
          <div>
            {loading ? (
              <Skeleton width={64} />
            ) : (
              <span>{ru ? 'Анна Ким' : 'Anna Kim'}</span>
            )}
          </div>
          <div>
            {loading ? (
              <Skeleton width={ru ? 152 : 108} />
            ) : (
              <span>{ru ? 'Дизайнер интерфейсов' : 'Product designer'}</span>
            )}
          </div>
        </div>
      </div>
      <Button onClick={() => setLoading(current => !current)}>
        {loading
          ? ru
            ? 'Показать данные'
            : 'Show content'
          : ru
            ? 'Показать загрузку'
            : 'Show loading'}
      </Button>
    </div>
  )
}
export const SkeletonRoles: Story = {
  name: 'Content',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Profile />
    </UiCanvas>
  ),
}
