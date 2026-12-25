import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  Checkbox,
  DateTimeField,
  NumberField,
  Segments,
  UiLocaleProvider,
} from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { storyCaption } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Content',
  id: 'tessera-ui-kit-standards-content',
  parameters: noControls(),
} satisfies Meta
export default meta

const locales = ['ru-RU', 'en-US', 'en-GB'].map(value => ({
  value,
  label: value,
}))

function attendance(count: number | null, language: string, locale: string) {
  const ru = language === 'ru-RU'
  if (count === null)
    return ru ? 'Число участников не указано' : 'Attendance unknown'
  const number = new Intl.NumberFormat(locale).format(count)
  const form = new Intl.PluralRules(language).select(count)
  const nouns = {
    ru: { one: 'участник', few: 'участника', other: 'участников' },
    en: { one: 'participant', few: 'participants', other: 'participants' },
  }
  return (
    number +
    ' ' +
    nouns[ru ? 'ru' : 'en'][form === 'one' || form === 'few' ? form : 'other']
  )
}

function Meeting() {
  const lang = useStoryLocale()
  const [chosen, setChosen] = useState<string>()
  const locale = chosen ?? (lang === 'ru' ? 'ru-RU' : 'en-US')
  const ru = locale === 'ru-RU'
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  const [count, setCount] = useState<number | null>(21)
  const [usFormat, setUsFormat] = useState(false)
  return (
    <UiCanvas>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          width: 360,
          maxWidth: '100%',
          gap: 16,
        }}
      >
        <Segments
          aria-label={lang === 'ru' ? 'Язык и регион' : 'Language and region'}
          options={locales}
          value={locale}
          onValueChange={setChosen}
        />
        <Checkbox checked={usFormat} onCheckedChange={setUsFormat}>
          {lang === 'ru'
            ? 'Использовать формат США для всех языков'
            : 'Use US formatting for every language'}
        </Checkbox>
        <UiLocaleProvider
          lang={locale}
          locale={usFormat ? 'en-US' : locale}
          messages={{
            increase: ru ? 'Добавить участника' : 'Add a participant',
            decrease: ru ? 'Убрать участника' : 'Remove a participant',
          }}
        >
          <div
            lang={locale}
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              gap: 12,
            }}
          >
            <DateTimeField
              label={ru ? 'Начало встречи' : 'Meeting start'}
              value={start}
              onValueChange={setStart}
            />
            <NumberField
              label={ru ? 'Число участников' : 'Participant count'}
              min={0}
              value={count}
              onValueChange={setCount}
            />
            <output style={storyCaption}>
              {attendance(count, locale, usFormat ? 'en-US' : locale)}
            </output>
          </div>
        </UiLocaleProvider>
      </div>
    </UiCanvas>
  )
}

export const LanguageAndRegion: StoryObj<typeof meta> = {
  render: () => <Meeting />,
}
