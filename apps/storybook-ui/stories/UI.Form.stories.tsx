import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useState } from 'react'
import type {
  DemoMeta,
  DemoStory,
} from '../../../examples/storybook/shared/demoMeta'
import { expect, userEvent } from 'storybook/test'
import { Form, Button, DateField, TextField, Select } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/TextFieldExamples.module.css'

const meta = {
  title: 'Quarelle/UI Kit/Form',
  id: 'tessera-ui-form',
  component: Form,
  render: args => <Invite {...args} />,
  argTypes: { draft: { control: 'boolean' }, group: { control: 'boolean' } },
  parameters: noControls(),
} satisfies DemoMeta<typeof Invite>
export default meta
type Story = DemoStory<typeof meta>

function Invite({ draft, group }: { draft?: boolean; group?: boolean }) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [team, setTeam] = useState<string[]>([])
  const [expires, setExpires] = useState<string | null>('2027-03-12')
  const [result, setResult] = useState<'draft' | 'sent' | null>(null)
  return (
    <Form
      className={styles.stack}
      lang={lang}
      onReset={() => {
        setResult(null)
        setTeam([])
      }}
      onSubmit={event => {
        event.preventDefault()
        setResult(
          (event.nativeEvent as SubmitEvent).submitter?.hasAttribute(
            'formnovalidate',
          )
            ? 'draft'
            : 'sent',
        )
      }}
      onChange={() => setResult(null)}
    >
      {group && (
        <Select<string>
          multiple
          label={ru ? 'Команды' : 'Teams'}
          required
          lang={lang}
          options={[
            { value: 'design', label: ru ? 'Дизайн' : 'Design' },
            { value: 'support', label: ru ? 'Поддержка' : 'Support' },
          ]}
          value={team}
          onValueChange={value => {
            setTeam(value)
            setResult(null)
          }}
        />
      )}
      <TextField
        name="email"
        label={ru ? 'Электронная почта' : 'Email'}
        lang={lang}
        type="email"
        required
      />
      {group && (
        <DateField
          label={ru ? 'Приглашение действует до' : 'Invitation expires'}
          value={expires}
          locale={ru ? 'ru-RU' : 'en-US'}
          onValueChange={value => {
            setExpires(value)
            setResult(null)
          }}
        />
      )}
      <div className={styles.actions}>
        <Button type="submit">{ru ? 'Пригласить' : 'Invite'}</Button>
        {draft && (
          <Button type="submit" formNoValidate variant="ghost">
            {ru ? 'Сохранить черновик' : 'Save draft'}
          </Button>
        )}
        {!group && !draft && (
          <Button type="reset" variant="ghost">
            {ru ? 'Сбросить' : 'Reset'}
          </Button>
        )}
      </div>
      <output className={styles.result}>
        {result === 'sent'
          ? ru
            ? 'Приглашение отправлено'
            : 'Invitation sent'
          : result === 'draft'
            ? ru
              ? 'Черновик сохранён'
              : 'Draft saved'
            : null}
      </output>
    </Form>
  )
}
export const FormPlayground: Story = {
  name: 'Playground',
  args: { draft: false, group: false },
  parameters: { controls: { disable: false, include: ['draft', 'group'] } },
  render: args => (
    <UiCanvas>
      <Invite {...args} />
    </UiCanvas>
  ),
}
export const FormVariants: Story = {
  name: 'Variants',
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          rows={[
            {
              label: ru ? 'С проверкой' : 'Validation',
              cells: [<Invite key="send" />],
            },
            {
              label: ru ? 'С черновиком' : 'Draft option',
              cells: [<Invite key="draft" draft />],
            },
          ]}
        />
      </UiCanvas>
    )
  },
}
export const FormValidation: Story = {
  name: 'Validation',
  render: () => (
    <UiCanvas>
      <Invite group />
    </UiCanvas>
  ),
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    await userEvent.click(
      canvas.getByRole('button', { name: /Пригласить|Invite/ }),
    )
    await expect(canvas.getAllByRole('alert')).toHaveLength(2)
    await expect(
      canvas.getByRole('button', { name: /Команды, Выберите|Teams, Select/ }),
    ).toHaveFocus()
  },
}
