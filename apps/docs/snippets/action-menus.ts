import type { TablePlugin } from '@quarelle/core'
import { actionMenus } from '@quarelle/plugins'

export const pluginsForFiles = (files: TablePlugin) => [files, actionMenus()]
