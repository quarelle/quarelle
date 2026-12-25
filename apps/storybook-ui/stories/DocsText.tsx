import { useContext, type ReactNode } from 'react'
import { DocsContext, Source, useOf } from '@storybook/addon-docs/blocks'

import {
  storyLocaleOf,
  type StoryLocale,
  type StoryText,
} from '../../../examples/storybook/shared/__mocks__/storyText'

export type DocsTranslation = Record<StoryLocale, ReactNode>

// Абзацы MDX находятся вне декоратора истории, поэтому читаем Language из Docs.
export function useDocsLocale() {
  const context = useContext(DocsContext)
  const { story } = useOf('story', ['story'])
  return storyLocaleOf(context.getStoryContext(story).globals.locale)
}

export function DocsText({ text }: { text: DocsTranslation }) {
  const value = text[useDocsLocale()]
  return typeof value === 'string' ? inlineCode(value) : value
}

export type DocsStates = Record<
  string,
  {
    title: StoryText
    description: StoryText
    example: StoryText
  }
>

export function DocsState({
  state,
  level = 3,
  id,
  children,
}: {
  state: DocsStates[string]
  id: string
  level?: 3 | 4
  children: ReactNode
}) {
  const locale = useDocsLocale()
  const Heading = level === 3 ? 'h3' : 'h4'
  return (
    <section>
      <Heading id={id}>{state.title[locale]}</Heading>
      {state.description[locale].split('\n\n').map(paragraph => (
        <p key={paragraph}>{inlineCode(paragraph)}</p>
      ))}
      {children}
      <Source language="tsx" code={state.example[locale]} />
    </section>
  )
}

function inlineCode(value: string) {
  return value
    .split(/(`[^`]+`)/g)
    .map((part, i) => (i % 2 ? <code key={i}>{part.slice(1, -1)}</code> : part))
}
export const docsSections = {
  composition: { ru: 'Композиция', en: 'Composition' },
  behavior: { ru: 'Поведение', en: 'Behavior' },
  states: { ru: 'Состояния', en: 'States' },
  accessibility: { ru: 'Доступность', en: 'Accessibility' },
  styling: { ru: 'Стилизация', en: 'Styling' },
} satisfies Record<string, DocsTranslation>

// Флажок в режиме чтения становится статическим индикатором.
// Переключатель и группа радиокнопок сохраняют клавиатурный фокус.
export function ChoiceModes({
  control,
}: {
  control: 'Checkbox' | 'Radio' | 'Switch'
}) {
  const ru = useDocsLocale() === 'ru'
  const yes = ru ? 'Да' : 'Yes',
    no = ru ? 'Нет' : 'No'
  const rows = [
    [
      'disabled',
      ru ? 'Действие недоступно' : 'The action is unavailable',
      control === 'Radio' ? yes : no,
    ],
    [
      'readOnly',
      ru ? 'Значение можно только просмотреть' : 'The value is for review only',
      control === 'Checkbox' ? no : yes,
    ],
  ]
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">{ru ? 'Режим' : 'Mode'}</th>
          <th scope="col">{ru ? 'Когда применять' : 'When to use'}</th>
          <th scope="col">{ru ? 'Фокус по Tab' : 'In tab order'}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([prop, reason, focus]) => (
          <tr key={prop}>
            <th scope="row">
              <code>{prop}</code>
            </th>
            <td>{reason}</td>
            <td>{focus}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
