import { type ReactNode, useState } from 'react'

import { Button } from '@quarelle/ui'
import { VariantGrid } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'

/** Порталы конкурируют за фокус и место у якоря. Открываем только выбранный пример. */
export const VariantGallery = ({
  examples,
  exclusive = false,
}: {
  examples: Record<string, ReactNode>
  exclusive?: boolean
}) => {
  const [selected, select] = useState(Object.keys(examples)[0]!)
  if (exclusive)
    return (
      <>
        <UiCanvas>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {Object.keys(examples).map(label => (
              <Button
                key={label}
                aria-pressed={label === selected}
                variant={label === selected ? 'outline' : 'ghost'}
                onClick={() => select(label)}
              >
                {label}
              </Button>
            ))}
          </div>
        </UiCanvas>
        <div key={selected}>{examples[selected]}</div>
      </>
    )
  return (
    <UiCanvas>
      <VariantGrid
        rows={Object.entries(examples).map(([label, example]) => ({
          label,
          cells: [
            <div
              key={label}
              style={{
                display: 'grid',
                maxWidth: 'min(100%, 560px)',
                gridTemplateColumns: 'minmax(0, 1fr)',
              }}
            >
              {example}
            </div>,
          ],
        }))}
      />
    </UiCanvas>
  )
}
