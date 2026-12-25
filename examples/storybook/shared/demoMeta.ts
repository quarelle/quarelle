import type { Meta, StoryObj } from '@storybook/react'

// Docgen reads the public component. Controls and render belong to the demo.
export type DemoMeta<Args> = Omit<Meta<Args>, 'component'> &
  Required<Pick<Meta, 'component'>> &
  Required<Pick<Meta<Args>, 'render'>>

export type DemoStory<M> = StoryObj<Omit<M, 'component'>>
