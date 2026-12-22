/* global document, Image */
import { chromium } from 'playwright'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'

const store = resolve('node_modules/.pnpm')
const sharp = createRequire(
  join(
    store,
    readdirSync(store).find(x => x.startsWith('sharp@')),
    'index.cjs',
  ),
)('sharp')
const root = process.argv[2]
const data = JSON.parse(readFileSync(join(root, 'images.json')))
const ids = Object.keys(data)
const offsets = Object.fromEntries(
  [
    ...readFileSync(
      'node_modules/intl-tel-input/dist/css/intlTelInput.css',
      'utf8',
    ).matchAll(/\.iti__([a-z]{2}) \{\s+--iti-flag-offset: (-?\d+);/g),
  ].map(m => [m[1], -Number(m[2])]),
)
const sprite =
  'data:image/webp;base64,' +
  readFileSync('node_modules/intl-tel-input/dist/img/flags@2x.webp').toString(
    'base64',
  )
const browser = await chromium.launch()
try {
  const report = {}
  for (const width of [14, 16, 28, 32, 48, 64]) {
    const height = Math.round(width * 0.75)
    const cols = 18
    const page = await browser.newPage({
      viewport: {
        width: width * cols,
        height: height * Math.ceil(ids.length / cols),
      },
    })
    let ref
    for (const mode of ['original', 'svg', 32, 48, 64, 'sprite']) {
      const urls = ids.map(id =>
        mode === 'original'
          ? 'data:image/svg+xml;base64,' +
            readFileSync(
              join(
                process.env.FLAG_ICONS_4X3 ??
                  'node_modules/flag-icons/flags/4x3',
                id + '.svg',
              ),
            ).toString('base64')
          : data[id][mode],
      )
      await page.evaluate(
        async ({ urls, width, height, sprite, indices, mode }) => {
          document.body.style.cssText = 'margin:0;display:flex;flex-wrap:wrap'
          document.body.replaceChildren()
          if (mode === 'sprite') {
            const img = new Image()
            img.src = sprite
            await img.decode()
            for (const i of indices) {
              const el = document.createElement('span')
              el.style.cssText =
                'width:' +
                width +
                'px;height:' +
                height +
                'px;background-size:24400% 100%;background-position:' +
                (i / 243) * 100 +
                '% 0;background-repeat:no-repeat;background-image:url(' +
                sprite +
                ')'
              document.body.append(el)
            }
            return
          }
          await Promise.all(
            urls.map(url => {
              const img = new Image(width, height)
              img.src = url
              document.body.append(img)
              return img.decode()
            }),
          )
        },
        {
          urls,
          width,
          height,
          sprite,
          indices: ids.map(k => offsets[k]),
          mode,
        },
      )
      const screenshot = await page.screenshot()
      const buf = await sharp(screenshot).removeAlpha().raw().toBuffer()
      if (!ref) {
        ref = buf
        continue
      }
      const values = ids
        .map((id, i) => {
          let total = 0
          for (let y = 0; y < height; y++)
            for (let x = 0; x < width * 3; x++) {
              const j =
                ((Math.floor(i / cols) * height + y) * cols + (i % cols)) *
                  width *
                  3 +
                x
              total += Math.abs(buf[j] - ref[j])
            }
          return [total / (height * width * 3), id]
        })
        .sort((a, b) => a[0] - b[0])
      report[mode + '-' + width] = values
      console.log(
        width,
        mode,
        ...[0.5, 0.95, 1].map(q =>
          values[Math.ceil(q * ids.length) - 1][0].toFixed(2),
        ),
        values.at(-1)[1],
      )
    }
    await page.close()
  }
  writeFileSync(join(root, 'quality.json'), JSON.stringify(report))
} finally {
  await browser.close()
}
