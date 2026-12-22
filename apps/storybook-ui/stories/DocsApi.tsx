import { PureArgsTable } from '@storybook/addon-docs/blocks'
import { useDocsLocale } from './DocsText'
import styles from './DocsApi.module.css'
import types from './uiApi.json'

type Field = readonly [ru: string, en: string, defaultValue?: string]
export type ApiSections = {
  [K in keyof typeof types]?: { [P in keyof (typeof types)[K]]: Field }
}
const elements: Partial<Record<keyof ApiSections, string>> = {
  Button: 'button',
  SelectTrigger: 'button',
  ButtonLink: 'a',
  TextLink: 'a',
  IconButton: 'button',
  Bubble: 'span',
  RadioGroup: 'div',
  RadioGroupItem: 'span',
  Switch: 'span',
  Field: 'input',
  Form: 'form',
  NumberField: 'input',
  DecimalField: 'input',
  FieldError: 'span',
}

// PureArgsTable задаёт английские заголовки строковыми литералами.
// При смене языка таблица перемонтируется с исходными подписями.
function translateHeadings(region: HTMLDivElement | null) {
  const labels: Record<string, { ru: string }> = {
    Name: { ru: 'Свойство' },
    Description: { ru: 'Описание' },
    Default: { ru: 'По умолчанию' },
  }
  for (const span of region?.querySelectorAll('thead th span') ?? []) {
    const title = labels[span.textContent ?? '']
    if (title) span.textContent = title.ru
  }
}

export function DocsApi({ sections }: { sections: ApiSections }) {
  const locale = useDocsLocale()
  const ru = locale === 'ru'
  return (
    <div data-ui-api="">
      <p>
        {ru
          ? 'Звёздочкой отмечены обязательные свойства.'
          : 'An asterisk marks required props.'}
      </p>
      {(Object.keys(sections) as (keyof ApiSections)[]).map(key => {
        const fields = sections[key]!
        const element = elements[key]
        const schema: Record<
          string,
          { type: string; required: boolean; detail?: string }
        > = types[key]
        const rows = Object.fromEntries(
          Object.entries<Field>(fields).map(([name, field]) => {
            const { type, required, detail } = schema[name]
            return [
              name,
              {
                name,
                description: field[ru ? 0 : 1],
                type: { name: 'other', value: type, required },
                table: {
                  type: { summary: type, detail },
                  defaultValue:
                    field[2] === undefined ? undefined : { summary: field[2] },
                },
              },
            ]
          }),
        )
        const heading =
          key.startsWith('PanelStack') && key !== 'PanelStack'
            ? key.replace('PanelStack', 'PanelStack.')
            : key.startsWith('Menu') && key !== 'Menu'
              ? key.replace('Menu', 'Menu.')
              : key.startsWith('Popover') && key !== 'Popover'
                ? key.replace('Popover', 'Popover.')
                : key === 'CheckboxGroupItem' || key === 'RadioGroupItem'
                  ? key.replace(/Item$/, '.Item')
                  : key === 'ButtonLink'
                    ? 'Button · href'
                    : key === 'LinkOption'
                      ? 'SegmentedLinks · options[]'
                      : key
        return (
          <section key={key} data-api-section={key}>
            <h3 id={'api-' + key.toLowerCase()}>{heading}</h3>
            {element && (
              <p>
                {ru
                  ? 'Также поддерживаются HTML- и ARIA-атрибуты элемента '
                  : 'Also supports HTML and ARIA attributes for '}
                <code>{'<' + element + '>'}</code>.
              </p>
            )}
            <div
              key={locale}
              ref={ru ? translateHeadings : undefined}
              className={styles.scroll}
              role="region"
              aria-label={heading}
            >
              <PureArgsTable rows={rows} />
            </div>
          </section>
        )
      })}
    </div>
  )
}
