import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, TextField } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from '../__mocks__/WidthComparison'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'
import styles from '../__mocks__/TextFieldExamples.module.css'

const meta = {
  title: 'Quarelle/UI Kit/Patterns/Forms',
  id: 'tessera-ui-kit-patterns-forms',
  parameters: noControls(),
} satisfies Meta
export default meta

function ReportForm() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [saved, setSaved] = useState(false)
  return (
    <form
      className={styles.stack}
      style={{ width: '100%', gridTemplateColumns: 'minmax(0, 1fr)' }}
      onChange={() => setSaved(false)}
      onReset={() => setSaved(false)}
      onSubmit={event => {
        event.preventDefault()
        setSaved(true)
      }}
    >
      <TextField
        lang={lang}
        type="url"
        name="report"
        required
        label={
          ru
            ? 'Ссылка на еженедельный отчёт для участников проекта'
            : 'Link to the weekly report for project members'
        }
        description={
          ru
            ? 'Убедитесь, что все получатели могут открыть отчёт по этой ссылке.'
            : 'Make sure everyone on the mailing list can open the report with this link.'
        }
        defaultValue="reports.example.com/weekly"
      />
      <TextField
        lang={lang}
        type="email"
        name="recipient"
        required
        label={
          ru
            ? 'Адрес электронной почты для отправки отчёта'
            : 'Email address for weekly report delivery'
        }
        description={
          ru
            ? 'Чтобы отправить отчёт всей команде, укажите адрес группы рассылки.'
            : 'To send the report to the whole team, enter the mailing list address.'
        }
        defaultValue="team.example.com"
      />
      <div className={styles.actions}>
        <Button type="submit">
          {ru
            ? 'Сохранить настройки рассылки'
            : 'Save report delivery settings'}
        </Button>
        <Button type="reset" variant="ghost">
          {ru ? 'Восстановить исходные значения' : 'Restore original values'}
        </Button>
      </div>
      {saved && (
        <output className={styles.result}>
          {ru
            ? 'Оба адреса прошли проверку'
            : 'Both addresses passed validation'}
        </output>
      )}
    </form>
  )
}

export const LongLabels = {
  name: 'Long labels',
  render: () => (
    <UiCanvas>
      <WidthComparison wide={560} limit={204}>
        <ReportForm />
      </WidthComparison>
    </UiCanvas>
  ),
} satisfies StoryObj<typeof meta>
