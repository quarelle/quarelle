import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Button, Segments, TagGroup } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/TagMotion.module.css'

const initial = [0, 1, 2, 3, 4, 5, 6]
function Comparison() {
  const ru = useStoryLocale() === 'ru'
  const labels = ru
    ? ['Москва', 'Казань', 'Омск', 'Самара', 'Томск', 'Тула', 'Пермь']
    : ['Moscow', 'Kazan', 'Omsk', 'Samara', 'Tomsk', 'Tula', 'Perm']
  const [keys, setKeys] = useState(initial)
  const [mode, setMode] = useState('instant')
  const [pending, setPending] = useState<number[]>([])
  const [failed, setFailed] = useState<number[]>([])
  async function remove(key: number) {
    setKeys(current => current.filter(value => value !== key))
    setFailed(current => current.filter(value => value !== key))
    if (mode !== 'instant') {
      setPending(current => [...current, key])
      await new Promise(resolve => setTimeout(resolve, 1200))
      setPending(current => current.filter(value => value !== key))
      if (mode === 'fail') {
        setFailed(current => [...current, key])
        setKeys(current =>
          initial.filter(value => value === key || current.includes(value)),
        )
      }
    }
  }
  const items = keys.map(value => ({
    value,
    label: labels[value]!,
  }))
  const options = [
    { value: 'instant', label: ru ? 'Сразу' : 'Instant' },
    { value: 'save', label: ru ? 'С запросом' : 'Request' },
    { value: 'fail', label: ru ? 'Ошибка' : 'Failure' },
  ]
  return (
    <UiCanvas>
      <div className={styles.demo}>
        <div className={styles.controls}>
          <Segments
            aria-label={ru ? 'Удаление' : 'Removal'}
            options={options}
            value={mode}
            onValueChange={setMode}
          />
          <Button
            disabled={keys.length === initial.length || pending.length > 0}
            onClick={() => {
              setKeys(initial)
              setFailed([])
            }}
          >
            {ru ? 'Вернуть все' : 'Restore all'}
          </Button>
        </div>
        <div className={styles.samples}>
          {[false, true].map(animated => {
            const label = animated
              ? ru
                ? 'С переходом'
                : 'With motion'
              : ru
                ? 'Без перехода'
                : 'Without motion'
            const group = (
              <TagGroup
                items={items}
                label={label}
                removeLabel={ru ? 'Удалить' : 'Remove'}
                onRemove={remove}
              />
            )
            return (
              <div key={label} className={styles.sample}>
                <strong>{label}</strong>
                <div
                  className={animated ? undefined : styles.baseline}
                  data-motion-stage={animated ? '' : undefined}
                >
                  {group}
                </div>
                <span className={styles.count}>
                  {ru ? 'Складов' : 'Warehouses'} · {keys.length}
                </span>
              </div>
            )
          })}
        </div>
        <div role="status">
          {failed.length > 0 &&
            (ru ? 'Не удалось удалить ' : 'Could not remove ') +
              failed
                .map(key => (ru ? `«${labels[key]}»` : labels[key]))
                .join(', ')}
        </div>
      </div>
    </UiCanvas>
  )
}

const meta = {
  title: 'Quarelle/Common/Motion',
  id: 'tessera-common-motion',
  tags: ['!test', '!autodocs'],
  parameters: { chromatic: { disableSnapshot: true } },
} satisfies Meta
export default meta
export const TagGroupComparison: StoryObj<typeof meta> = {
  name: 'TagGroup',
  parameters: noControls(),
  render: () => <Comparison />,
}
