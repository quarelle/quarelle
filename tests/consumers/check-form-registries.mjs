import assert from 'node:assert/strict'
import { join } from 'node:path'
import { build } from 'vite'

// Use the actual field bundled for grid editors, without making it a plugin API.
export async function checkFormRegistries(root, browser) {
  const input = join(root, 'ui', 'validation-probe.js').replaceAll('\\', '/')
  const code = `
    import {createElement as h, useState} from 'react'
    import {createRoot} from 'react-dom/client'
    import {Calendar, Form, TimeField} from './dist/index.js'
    import {TimeField as PluginTime} from '@quarelle/plugins-runtime'

    import {Calendar as GridCalendar} from '@quarelle/plugins-runtime/internal/runtime'
    const day = '2024-02-28'
    const timeZone = 'America/Los_Angeles'
    globalThis.days = {}
    createRoot(document.body.appendChild(document.createElement('div'))).render([
      h('section', {key:'ui', id:'ui-date'}, h(Calendar, {
        mode:'single', value:day, locale:'ru-RU', timeZone,
        onValueChange:v => { globalThis.days.ui = v },
      })),
      h('section', {key:'plugins', id:'plugins-date'}, h(GridCalendar, {
        mode:'single', day, labels:{previousMonth:'Previous', nextMonth:'Next'}, timeZone,
        onDay:v => { globalThis.days.plugins = v },
      })),
    ])
    globalThis.submits = {}
    const committed = {}
    function Example({id, Field, error}) {
      const [value, set] = useState('10:15')
      return h(Form, {id, onSubmit(e) {
        e.preventDefault()
        globalThis.submits[id] = [value, committed[id]]
      }}, h(Field, {locale:'en-GB', label:'Time', error, value, onValueChange:set, onValueCommitted:v => { committed[id] = v }}),
          h('button', {type:'submit'}, 'Save'))
    }
    createRoot(document.body.appendChild(document.createElement('div'))).render(
      Object.entries({ui:TimeField, plugins:PluginTime}).flatMap(([name, Field]) =>
        ['', 'invalid'].map(error => {
          const id = name + error
          return h(Example, {key:id, id, Field, error:error || undefined})
        })))
  `
  const { output } = await build({
    configFile: false,
    root: join(root, 'ui'),
    publicDir: false,
    logLevel: 'error',
    plugins: [
      {
        name: 'validation-probe',
        resolveId(id) {
          if (id === input) return input
        },
        load(id) {
          if (id === input) return code
        },
      },
    ],
    build: {
      write: false,
      rollupOptions: { input, output: { format: 'iife' } },
    },
  })
  const ids = output.flatMap(chunk =>
    chunk.type === 'chunk' ? chunk.moduleIds : [],
  )
  for (const suffix of [
    '/ui/form/src/validation.js',
    '/@base-ui/react/internals/direction-context/DirectionContext.js',
    '/react-day-picker/dist/esm/DayPicker.js',
    '/@date-fns/tz/date/index.js',
    '/date-fns/format.js',
  ]) {
    const copies = ids.filter(id => id.replaceAll('\\', '/').endsWith(suffix))
    assert.equal(copies.length, 1, 'Expected one shared module: ' + suffix)
  }
  const page = await browser.newPage()
  try {
    page.setDefaultTimeout(5000)
    await page.addScriptTag({
      content: output.find(x => x.type === 'chunk' && x.isEntry).code,
    })
    for (const name of ['ui', 'plugins']) {
      const leapDay = page
        .locator('#' + name + '-date')
        .getByRole('button', { name: /^29,/ })
      await leapDay.click()
      assert.equal(
        await page.evaluate(key => globalThis.days[key], name),
        '2024-02-29',
      )
      const form = page.locator('#' + name)
      // One digit remains a draft until requestSubmit completes it without blur.
      await form.getByRole('spinbutton').first().press('2')
      await form.evaluate(el => el.requestSubmit())
      const invalid = page.locator('#' + name + 'invalid')
      await invalid.locator('button[type=submit]').focus()
      await invalid.evaluate(el => el.requestSubmit())
      const focused = await invalid
        .getByRole('spinbutton')
        .first()
        .evaluate(el => el === el.ownerDocument.activeElement)
      const submits = await page.evaluate(() => globalThis.submits)
      assert.deepEqual(
        {
          submitted: submits[name],
          invalid: submits[name + 'invalid'],
          focused,
        },
        { submitted: ['02:15', '02:15'], invalid: undefined, focused: true },
        'Form + TimeField from ' + name,
      )
    }
  } finally {
    await page.close()
  }
}
