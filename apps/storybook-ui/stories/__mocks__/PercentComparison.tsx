import { useState, type ReactNode } from 'react'
import { storyCaption } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'

type ExampleProps<T> = {
  label: string
  defaultValue: T
  format: { style: 'percent' } | { style: 'unit'; unit: 'percent' }
  onValueChange: (value: T | null) => void
  onValueCommitted: (value: T | null) => void
}

type ComparisonProps<T> = {
  ratio: T
  amount: T
  children: (props: ExampleProps<T>) => ReactNode
}

function PercentExample<T>({
  initial,
  ratio,
  children,
}: {
  initial: T
  ratio: boolean
  children: ComparisonProps<T>['children']
}) {
  const ru = useStoryLocale() === 'ru'
  const [value, setValue] = useState<T | null>(initial)
  const [saved, save] = useState<T | null>(initial)
  const labels = ru
    ? (['Доля', 'Процентное значение'] as const)
    : (['Ratio', 'Percentage'] as const)
  return (
    <div
      style={{ display: 'grid', gap: 6, minWidth: 0, overflowWrap: 'anywhere' }}
    >
      {children({
        label: labels[ratio ? 0 : 1],
        defaultValue: initial,
        onValueChange: setValue,
        onValueCommitted: save,
        format: ratio
          ? { style: 'percent' }
          : { style: 'unit', unit: 'percent' },
      })}
      <output style={storyCaption}>
        {ru ? 'Значение' : 'Value'} · <code>{JSON.stringify(value)}</code>
      </output>
      <output style={storyCaption}>
        {ru ? 'Подтверждено' : 'Committed'} ·{' '}
        <code>{JSON.stringify(saved)}</code>
      </output>
    </div>
  )
}

export function PercentComparison<T>({
  ratio,
  amount,
  children,
}: ComparisonProps<T>) {
  return (
    <div
      style={{ display: 'flex', flexWrap: 'wrap', gap: 20, maxWidth: '100%' }}
    >
      <PercentExample initial={ratio} ratio>
        {children}
      </PercentExample>
      <PercentExample initial={amount} ratio={false}>
        {children}
      </PercentExample>
    </div>
  )
}
