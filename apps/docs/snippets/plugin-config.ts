import { definePlugin, type DefinePluginConfig } from '@quarelle/core'

type FavoritesOptions = { onChange: (id: string) => void }

const config = {
  id: 'favorites',
  hooks: ({ onChange }) => ({ onChange }),
} satisfies DefinePluginConfig<FavoritesOptions>

export const favorites = definePlugin<FavoritesOptions>()(config)
