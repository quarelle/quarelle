import { mkdirSync, writeFileSync } from 'node:fs'
import { Converter } from 'typedoc'
import { translateProject } from '../../../tools/docs/api-reference/catalog.ts'

// The second renderer revives this copy. The English reflection graph stays intact.
export function load(app) {
  app.converter.on(Converter.EVENT_END, context => {
    const model = app.serializer.projectToObject(context.project, process.cwd())
    const { total, translated } = translateProject(model)
    console.log(`[api] RU summaries: ${translated}/${total}`)
    mkdirSync('.astro', { recursive: true })
    writeFileSync('.astro/api.ru.json', JSON.stringify(model))
  })
}
