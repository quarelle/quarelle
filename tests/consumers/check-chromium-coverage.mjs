import assert from 'node:assert/strict'
import ts from 'typescript'
import { convertChunk } from '../../tools/testing/convert-e2e.mjs'

// Real Chromium ranges and a real TSX transform, outside the application
// under measurement. Never add this probe to the E2E denominator.
export async function checkChromiumCoverage(browser) {
  const file = 'libs/ui/probe/src/Example.tsx'
  const source = [
    'function render(flag: boolean) {',
    '  if (flag) {',
    '    return <span>yes</span>',
    '  } else {',
    '    return <span>no</span>',
    '  }',
    '}',
    'function unused() { return 42 }',
    'globalThis.result = render(true)',
  ].join('\n')
  const output = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      jsx: ts.JsxEmit.React,
      jsxFactory: 'element',
      sourceMap: true,
      inlineSources: true,
    },
  })
  const code = output.outputText
  const map = { ...JSON.parse(output.sourceMapText), sources: [file] }
  const url = 'http://127.0.0.1/coverage-probe.js'
  const page = await browser.newPage()
  try {
    await page.route(url, route =>
      route.fulfill({ contentType: 'text/javascript', body: code }),
    )
    await page.addScriptTag({
      content: 'function element(tag, props, text) { return text }',
    })
    await page.coverage.startJSCoverage()
    await page.addScriptTag({ url })
    const script = (await page.coverage.stopJSCoverage()).find(
      entry => entry.url === url,
    )
    assert.equal(script?.source, code)
    assert.equal(
      await page.evaluate(() => Reflect.get(globalThis, 'result')),
      'yes',
    )
    const data = (
      await convertChunk('probe.js', code, map, [script.functions])
    )[file]
    const statements = Object.entries(data.statementMap).map(([id, loc]) => [
      loc.start.line,
      data.s[id],
    ])
    assert.ok(statements.some(([line, hit]) => line === 3 && hit === 1))
    assert.ok(statements.some(([line, hit]) => line === 5 && hit === 0))
    assert.deepEqual(Object.values(data.b), [[1, 0]])
    assert.deepEqual(Object.values(data.f), [1, 0])
    const lazy = (await convertChunk('probe.js', code, map, []))[file]
    for (const key of ['s', 'b', 'f']) {
      assert.deepEqual(Object.keys(lazy[key]), Object.keys(data[key]))
      assert.ok(
        Object.values(lazy[key])
          .flat()
          .every(n => n === 0),
      )
    }
  } finally {
    await page.close()
  }
}
