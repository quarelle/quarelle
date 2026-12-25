import schema from './schema.json'
import { uiPages } from './ru'
import type { ApiSections, Section, Translation } from './types'

export { uiPages }
export type { ApiSections }

const elements: Partial<Record<Section, string>> = {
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

function heading(key: Section) {
  if (key === 'ButtonLink') return 'Button · href'
  if (key === 'LinkOption') return 'SegmentedLinks · options[]'
  return key.replace(
    /^(PanelStack|Menu|Popover|CheckboxGroup|RadioGroup)(?=[A-Z])/,
    '$1.',
  )
}

// Some standalone exports (e.g. FieldError) share a Storybook page.
export function sectionsForExport(name: string): ApiSections | undefined {
  if (Object.hasOwn(uiPages, name)) return uiPages[name as keyof typeof uiPages]
  for (const page of Object.values<ApiSections>(uiPages)) {
    if (Object.hasOwn(page, name)) return { [name]: page[name as Section] }
  }
}

interface Prop {
  type: string
  detail?: string
  required: boolean
  description: string
  defaultValue?: string
  translateDefault?: boolean
}

/** Both renderers use the same section order, translations and code literals. */
export function referenceSections(sections: ApiSections, locale: 'ru' | 'en') {
  return (Object.keys(sections) as Section[]).map(key => {
    const fields: Record<string, Translation> = sections[key]!
    const props: Record<string, Prop> = schema[key]
    const rows = Object.entries(fields).map(([name, translation]) => {
      const prop = props[name]
      const [ru, value] =
        typeof translation === 'string' ? [translation] : translation
      return {
        name,
        type: prop.type,
        required: prop.required,
        detail: prop.detail,
        description: locale === 'ru' ? ru : prop.description,
        defaultValue:
          locale === 'ru' && prop.translateDefault ? value : prop.defaultValue,
      }
    })
    return { key, heading: heading(key), element: elements[key], rows }
  })
}
