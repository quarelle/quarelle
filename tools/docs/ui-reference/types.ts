import type schema from './schema.json'

export type Section = keyof typeof schema
export type Translation =
  string | readonly [description: string, defaultValue: string]
export type ApiSections = {
  [K in Section]?: { [P in keyof (typeof schema)[K]]: Translation }
}
