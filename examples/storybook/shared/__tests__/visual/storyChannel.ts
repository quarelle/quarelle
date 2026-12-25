import { Channel } from 'storybook/internal/channels'
import { addons } from 'storybook/preview-api'

/** Канал историй в тесте: без него каждый `getChannel` отдаёт новый, и события теряются. */
export const ensureStoryChannel = () => {
  if (!addons.hasChannel())
    addons.setChannel(
      new Channel({ transport: { setHandler: () => {}, send: () => {} } }),
    )
}
