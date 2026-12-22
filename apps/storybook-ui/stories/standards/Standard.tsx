import type { ComponentProps } from 'react'
import { Markdown } from '@storybook/addon-docs/blocks'
import styles from './Standard.module.css'

const repository =
  'https://github.com/quarelle/quarelle/blob/master/docs/ui-kit/'

function StandardLink({
  href = '',
  directory,
  ...props
}: ComponentProps<'a'> & { directory: string }) {
  const [file, fragment] = href.split('#')
  if (!file || /^https?:/.test(file)) return <a {...props} href={href} />
  const target = new URL(file, repository + directory).href
  const path = target.startsWith(repository)
    ? target.slice(repository.length)
    : ''
  const topic = /^(patterns\/)?([a-z-]+)\.md$/.exec(path)
  const component = /^components\/(\w+)\.md$/.exec(path)?.[1]
  const id = component
    ? 'tessera-ui-' +
      (component === 'RadioGroup' ? 'radio' : component.toLowerCase())
    : topic && path !== 'catalog.md'
      ? 'tessera-ui-kit-' + (topic[1] ? 'patterns-' : 'standards-') + topic[2]
      : undefined
  if (!id)
    return (
      <a
        {...props}
        href={new URL(href, repository + directory).href}
        target="_blank"
        rel="noreferrer"
      />
    )
  const hash = fragment ? '#' + fragment : ''
  return (
    <a
      {...props}
      target="_top"
      href={'./?path=/docs/' + id + '--docs' + hash}
    />
  )
}

export function Standard({
  source,
  directory = '',
}: {
  source: string
  directory?: '' | 'patterns/'
}) {
  return (
    <div className={styles.standard} lang="ru">
      <Markdown
        options={{
          disableParsingRawHTML: true,
          slugify: text =>
            text
              .toLowerCase()
              .replace(/[^\p{L}\d -]/gu, '')
              .trim()
              .replaceAll(' ', '-'),
          overrides: { a: { component: StandardLink, props: { directory } } },
        }}
      >
        {source}
      </Markdown>
    </div>
  )
}
