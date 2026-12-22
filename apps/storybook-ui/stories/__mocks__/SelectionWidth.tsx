import { useState, type ReactNode } from 'react'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import styles from './Selection.module.css'
export function SelectionWidth({
  children,
  initial,
}: {
  children: ReactNode
  initial: number
}) {
  const ru = useStoryLocale() === 'ru'
  const [width, setWidth] = useState(initial)
  return (
    <UiCanvas>
      <div className={styles.wide} style={{ display: 'grid', gap: 20 }}>
        <label className={styles.resize}>
          {ru ? 'Максимальная ширина поля' : 'Maximum field width'} · {width} px
          <input
            type="range"
            min={90}
            max={510}
            value={width}
            onChange={event => setWidth(event.target.valueAsNumber)}
          />
        </label>
        <div style={{ maxWidth: width, width: '100%', minWidth: 0 }}>
          {children}
        </div>
      </div>
    </UiCanvas>
  )
}
