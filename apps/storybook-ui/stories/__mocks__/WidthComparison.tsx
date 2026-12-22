import type { ReactNode } from 'react'

import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { VariantGrid } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'

export function WidthComparison({
  children,
  limit,
  wide,
}: {
  children: ReactNode | ((label: string) => ReactNode)
  limit: number
  wide?: number
}) {
  const ru = useStoryLocale() === 'ru'
  const wideLabel = ru ? 'Длинная подпись' : 'Long label'
  const narrowLabel = ru
    ? `Переполнение · ${limit} px`
    : `Label overflow · ${limit} px`
  const render = (label: string) =>
    typeof children === 'function' ? children(label) : children
  return (
    <VariantGrid
      rows={[
        {
          label: wideLabel,
          cells: [
            wide ? (
              <div
                key="wide"
                style={{ width: wide, maxWidth: '100%', minWidth: 0 }}
              >
                {render(wideLabel)}
              </div>
            ) : (
              render(wideLabel)
            ),
          ],
        },
        {
          label: narrowLabel,
          cells: [
            <div key="limited" style={{ width: limit, maxWidth: '100%' }}>
              {render(narrowLabel)}
            </div>,
          ],
        },
      ]}
    />
  )
}
