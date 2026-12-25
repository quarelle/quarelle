type GuideState = {
  title: { ru: string; en: string }
  description: string
  example: string
}
const usage = { ru: 'Использование', en: 'Usage' }
const variants = { ru: 'Варианты', en: 'Variants' }

// The first TSX fence separates the public explanation from contributor notes.
export function componentGuide(markdown: string) {
  const [name, ...sections] = markdown.replaceAll('\r', '').split(/^#{2,4} /m)
  function section(title: string) {
    const matches = sections.filter(part => part.startsWith(title + '\n'))
    if (matches.length !== 1)
      throw new Error(
        `${name.trim()} / ${title}: expected one section, found ${matches.length}`,
      )
    return matches[0].slice(title.length).trim()
  }
  function description(title: string, full = false) {
    const intro = section(title)
      .split(full ? /^```tsx$/m : '\n\n')[0]
      .trim()
    if (!intro || intro.startsWith('```'))
      throw new Error(`${name.trim()} / ${title}: missing introduction`)
    // Repository-relative links are only navigable from the Markdown guide.
    return intro.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  }
  function example(title: string, translations: [string, string][] = []) {
    const code = section(title)
      .match(/^```tsx\n([\s\S]*?)\n```$/m)?.[1]
      .trim()
    if (!code) throw new Error(`${name.trim()} / ${title}: missing TSX example`)
    return translations.reduce((text, [ru, en]) => {
      if (!text.includes(ru))
        throw new Error(`${name.trim()} / ${title}: missing example text ${ru}`)
      return text.replaceAll(ru, en)
    }, code)
  }
  function state({ title, ...en }: GuideState) {
    return {
      title,
      description: { ru: description(title.ru, true), en: en.description },
      example: { ru: example(title.ru), en: en.example },
    }
  }
  function variant(key: string) {
    const prefix = '- `' + key + '`. '
    const line = section(variants.ru)
      .split('\n')
      .find(row => row.startsWith(prefix))
    if (!line) throw new Error(`${name.trim()}: missing variant ${key}`)
    return line.slice(prefix.length)
  }
  return { usage, variants, description, example, state, variant }
}
