import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import schema from '../../../tools/docs/ui-reference/schema.json' with { type: 'json' }

const root = fileURLToPath(new URL('../dist/', import.meta.url))
const files = new Set(
  readdirSync(root, { recursive: true }).map(name =>
    name.replaceAll('\\', '/'),
  ),
)
const origin = new URL('https://quarelle.github.io/')
const anchors = new Map()
const references = new Map()
const missing = new Map()
const expectedProps = Object.entries(schema).flatMap(([section, props]) =>
  Object.keys(props).map(name => section + '.' + name),
)
const publishedProps = { en: new Set(), ru: new Set() }

// Check the emitted site, including TypeDoc fragments and fingerprinted assets.
// Public third-party sites and Chromatic are outside the build.
function check(source, value) {
  if (!value || /^(?:data|mailto|tel|javascript):/i.test(value)) return
  const url = new URL(value.replaceAll('&amp;', '&'), new URL(source, origin))
  if (url.origin !== origin.origin) return
  let path = decodeURIComponent(url.pathname.slice(1))
  if (!path || path.endsWith('/')) path += 'index.html'
  else if (files.has(path + '/index.html')) path += '/index.html'
  if (!files.has(path)) missing.set(path, source)
  else if (url.hash && path.endsWith('.html'))
    references.set(path + url.hash, source)
}

for (const file of files) {
  if (!/\.(css|html)$/.test(file)) continue
  const text = readFileSync(join(root, file), 'utf8')
  if (file.endsWith('.css')) {
    for (const [, url] of text.matchAll(/url\(['"]?([^'")]+)['"]?\)/g))
      check(file, url)
    continue
  }
  // Without this order the theme reset removes the spacing of guide text.
  if (text.includes('sl-markdown-content')) {
    const order = text.indexOf('@layer base, starlight;')
    const styles = text.search(
      /<link rel="stylesheet"|<style(?![^>]*layer-order)/,
    )
    if (order < 0 || (styles >= 0 && styles < order))
      throw new Error(`Style layers are not ordered first in ${file}`)
  }
  anchors.set(
    file,
    new Set(Array.from(text.matchAll(/\sid="([^"]+)"/g), match => match[1])),
  )
  if (/^(ru\/)?api\/ui\//.test(file)) {
    const locale = file.startsWith('ru/') ? 'ru' : 'en'
    for (const [, lang, prop] of text.matchAll(
      /data-api-prop="(en|ru):([^"]+)"/g,
    )) {
      if (lang !== locale)
        throw new Error(`Wrong API language for ${prop} in ${file}`)
      publishedProps[locale].add(prop)
    }
  }
  for (const [tag] of text.matchAll(
    /<(?:a|link|img|source|script|video|audio|iframe)\b[^>]*>/gi,
  )) {
    // Starlight emits locale metadata for 404.html, which Pages serves at the missing URL.
    if (
      file === '404.html' &&
      /^<link\b.*rel="(?:canonical|alternate)"/.test(tag)
    )
      continue
    for (const [, key, value] of tag.matchAll(
      /\s(src|srcset|href|poster)="([^"]+)"/g,
    )) {
      if (key === 'srcset' && !value.startsWith('data:')) {
        for (const item of value.split(','))
          check(file, item.trim().split(/\s+/)[0])
      } else check(file, value)
    }
  }
}

for (const [target, source] of references) {
  const index = target.indexOf('#')
  if (
    !anchors
      .get(target.slice(0, index))
      ?.has(decodeURIComponent(target.slice(index + 1)))
  )
    missing.set(target, source)
}
if (!anchors.has('index.html') || !anchors.has('ru/index.html'))
  throw new Error('Missing documentation home page')
for (const path of anchors.keys()) {
  if (!/^(ru\/)?api\//.test(path)) continue
  const pair = path.startsWith('ru/') ? path.slice(3) : 'ru/' + path
  if (!anchors.has(pair)) throw new Error('Missing API counterpart: ' + pair)
}
for (const [locale, props] of Object.entries(publishedProps)) {
  const absent = expectedProps.filter(id => !props.has(id))
  if (absent.length)
    throw new Error(`Missing UI properties (${locale}): ${absent.join(', ')}`)
}
if (missing.size) {
  for (const [target, source] of [...missing].slice(0, 20))
    console.error(source + ' -> ' + target)
  throw new Error(missing.size + ' broken local documentation links')
}
console.log('Verified local links and media in ' + anchors.size + ' HTML files')
