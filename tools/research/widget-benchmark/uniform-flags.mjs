// Read only the pinned archive's SVGs and license. Never run package code.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
export async function uniformFlags({
  archive,
  codes,
  used,
  sharp,
  svgUrl,
  raw,
  png,
  resize,
}) {
  assert.equal(
    createHash('sha512').update(readFileSync(archive)).digest('base64'),
    'py8JiEKzjhYw6HPJ0L7SxLgCYim36UPRTZX43/kqGueUCZLSvnrqAiwW8HtQibur7mdkFQUkjOgdK+o/9FBtaw==',
  )
  const tar = (...paths) =>
    execFileSync('tar', ['-xOf', archive, ...paths], { encoding: 'utf8' })
  const license = tar('package/LICENSE')
  const icons = {}
  for (const id of codes) {
    const svg = tar('package/3x2/' + id.toUpperCase() + '.svg').trim()
    assert.match(svg, /^<svg /)
    icons[id] = svgUrl(svg)
  }
  const pngs = {},
    avif = {},
    webp = {}
  for (const iso of used) {
    const ref = await png(Buffer.from(raw(iso)), 192)
    for (const [type, collection, encoded] of [
      [
        'png',
        pngs,
        resize(ref, 48).png({ palette: true, colours: 32, dither: 0 }),
      ],
      [
        'avif',
        avif,
        resize(ref, 48).avif({
          quality: 80,
          effort: 4,
          chromaSubsampling: '4:4:4',
        }),
      ],
      [
        'webp',
        webp,
        resize(ref, 48).webp({ quality: 85, effort: 5, smartSubsample: true }),
      ],
    ]) {
      const buf = await encoded.toBuffer()
      assert.equal((await sharp(buf).metadata()).width, 48)
      collection[iso] =
        'data:image/' + type + ';base64,' + buf.toString('base64')
    }
  }
  return {
    license,
    sets: { compact: icons, compactAll: icons, png: pngs, avif, webp },
  }
}
