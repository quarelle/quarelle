import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'

import { TextLink } from '@quarelle/ui'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { WidthComparison } from './__mocks__/WidthComparison'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'

const organization = 'https://opensource.org'
const license = organization + '/license/mit'
const newTab = { target: '_blank', rel: 'noopener' }

const meta = {
  title: 'Quarelle/UI Kit/TextLink',
  id: 'tessera-ui-textlink',
  component: TextLink,
  args: { href: license, children: 'MIT', variant: 'default' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'muted'] },
    children: { control: 'text' },
    href: { control: 'text' },
  },
  render: function Playground(args) {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <span>
          {ru
            ? 'Программа распространяется по лицензии '
            : 'The software is available under the '}
          <TextLink {...args} {...newTab} />
          {ru ? '.' : ' license.'}
        </span>
      </UiCanvas>
    )
  },
} satisfies Meta<typeof TextLink>

export default meta

export const TextLinkPlayground: StoryObj<typeof meta> = {
  name: 'Playground',
  parameters: defaultControls('variant', 'children', 'href'),
}

export const TextLinkVariants: StoryObj<typeof meta> = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          columns={ru ? ['Отдельно', 'В тексте'] : ['Standalone', 'In text']}
          rows={(['default', 'muted'] as const).map(variant => {
            const link = (
              <TextLink variant={variant} href={license} {...newTab}>
                {ru ? 'Лицензия MIT' : 'MIT License'}
              </TextLink>
            )
            return {
              label: variant === 'default' ? 'Default' : 'Muted',
              cells: [
                link,
                <span key={variant}>
                  {ru ? 'В документе «' : 'See the '}
                  {link}
                  {ru
                    ? '» описаны условия использования программы.'
                    : ' for the terms of use.'}
                </span>,
              ],
            }
          })}
        />
      </UiCanvas>
    )
  },
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const links = canvas.getAllByRole('link')
    expect(links).toHaveLength(4)
    for (const index of [1, 3]) {
      const inline = links[index]!
      expect(inline.textContent).toBe(links[index - 1]!.textContent)
      expect(inline.previousSibling?.nodeType).toBe(Node.TEXT_NODE)
      expect(inline.nextSibling?.nodeType).toBe(Node.TEXT_NODE)
    }
    for (const link of links) {
      expect(link).toHaveAttribute('href', license)
      expect(link).toHaveAttribute('target', '_blank')
      await userEvent.tab()
      await expect(link).toHaveFocus()
      const style = getComputedStyle(link)
      expect(style.outlineStyle).toBe('none')
      expect(style.textDecorationLine).toBe('underline')
      expect(style.textDecorationThickness).toBe('2px')
      expect(style.textUnderlineOffset).toBe('3px')
    }
  },
}

export const TextLinkOverflow: StoryObj<typeof meta> = {
  name: 'Label overflow',
  parameters: noControls(),
  render: function Overflow() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <WidthComparison wide={520} limit={200}>
          <div style={{ lineHeight: 1.5 }}>
            <p style={{ margin: '0 0 8px' }}>
              {ru ? 'См. ' : 'See the '}
              <TextLink href={license}>
                {ru
                  ? 'условия использования программы по лицензии MIT'
                  : 'terms of use for software under the MIT License'}
              </TextLink>
              .
            </p>
            <TextLink variant="muted" href={license}>
              {license}
            </TextLink>
          </div>
        </WidthComparison>
      </UiCanvas>
    )
  },
}

export const TextLinkMuted: StoryObj<typeof meta> = {
  name: 'Muted',
  parameters: noControls(),
  render: function FooterLinks() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <nav
          aria-label={ru ? 'Лицензии' : 'Licenses'}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}
        >
          <TextLink
            variant="muted"
            href={organization + '/licenses'}
            {...newTab}
          >
            {ru ? 'Все лицензии' : 'All licenses'}
          </TextLink>
          <TextLink variant="muted" href={license} {...newTab}>
            {ru ? 'Лицензия MIT' : 'MIT License'}
          </TextLink>
        </nav>
      </UiCanvas>
    )
  },
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    const links = canvas.getAllByRole('link')
    expect(links).toHaveLength(2)
    expect(links[0]).toHaveAttribute('href', organization + '/licenses')
    expect(links[1]).toHaveAttribute('href', license)
  },
}

export const TextLinkKeyboardFocus: StoryObj<typeof meta> = {
  name: 'Hover and keyboard focus',
  parameters: noControls(),
  render: function KeyboardFocus() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <TextLink href={organization} {...newTab}>
          Open Source Initiative
        </TextLink>
        <TextLink href={license} variant="muted" {...newTab}>
          {ru
            ? 'Лицензия MIT (в новой вкладке)'
            : 'MIT License (opens in a new tab)'}
        </TextLink>
      </UiCanvas>
    )
  },
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const [project, terms] = canvas.getAllByRole('link')
    await userEvent.tab()
    await expect(project).toHaveFocus()
    await userEvent.tab()
    await expect(terms).toHaveFocus()
    expect(getComputedStyle(project!).textDecorationLine).toBe('none')
    expect(getComputedStyle(terms!).textDecorationLine).toBe('underline')
    expect(terms).toHaveAttribute('target', '_blank')
    await userEvent.tab({ shift: true })
    await expect(project).toHaveFocus()
    expect(getComputedStyle(terms!).textDecorationLine).toBe('none')
  },
}
