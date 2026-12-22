import { useRef, useState } from 'react'
import { Combobox, ListBox, Select, UiPortalProvider } from '@quarelle/ui'
import styles from './Selection.module.css'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from './WidthComparison'
import { storyCaption } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'

export function LongOptions({
  kind,
}: {
  kind: 'ListBox' | 'Select' | 'Combobox'
}) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [value, onValueChange] = useState<string | null>('local')
  const portal = useRef<HTMLDivElement>(null)
  const labels = ru
    ? [
        'Казань',
        'Московский распределительный центр — Север',
        'Московский распределительный центр — Юг',
      ]
    : [
        'Leeds',
        'London distribution centre — North terminal',
        'London distribution centre — South terminal',
      ]
  const props = {
    lang,
    label: ru ? 'Склад' : 'Warehouse',
    options: ['local', 'N', 'S'].map((key, i) => ({
      value: key,
      label: labels[i]!,
      record: i
        ? ru
          ? i === 1
            ? 'Север'
            : 'Юг'
          : i === 1
            ? 'North'
            : 'South'
        : undefined,
    })),
    getOptionContent: ({
      option,
    }: {
      option: { value: string; label: string; record: string | undefined }
    }) => ({
      end: option.record && <span style={storyCaption}>{option.record}</span>,
    }),
    value,
    onValueChange,
  }
  return (
    <UiCanvas>
      <WidthComparison wide={490} limit={236}>
        {kind === 'ListBox' ? (
          <ListBox {...props} />
        ) : kind === 'Select' ? (
          <UiPortalProvider value={portal}>
            <Select {...props} />
          </UiPortalProvider>
        ) : (
          <Combobox {...props} />
        )}
      </WidthComparison>
      {kind === 'Select' && (
        <div ref={portal} className={styles.optionPortal} />
      )}
    </UiCanvas>
  )
}
