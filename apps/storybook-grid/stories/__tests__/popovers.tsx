import { composeStories } from '@storybook/react-vite'
import { render } from 'vitest-browser-react'
import * as stories from '../VisualPopovers.vr.stories'

const { AssembledPlayground } = composeStories(stories)

export const popupIds = stories.AssembledPlayground.argTypes!.popup!
  .options as readonly string[]

export const renderPopup = (popup: string) =>
  render(<AssembledPlayground popup={popup} />)

export const checkPopup = (popup: string) =>
  AssembledPlayground.play!({
    args: { popup },
    globals: { catalog: true },
  })
