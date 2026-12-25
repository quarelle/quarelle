import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { globSync, readFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { setTimeout as wait } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { resolveGuide } from './mdxGuides.ts'

const host = '127.0.0.1'

async function freePort() {
  const socket = createServer().listen(0, host)
  await once(socket, 'listening')
  const { port } = socket.address()
  socket.close()
  await once(socket, 'close')
  return port
}

async function checkPages(url, guides, signal) {
  let id = 0
  async function call(name, args) {
    const response = await fetch(url + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: ++id,
        method: 'tools/call',
        params: { name, arguments: args },
      }),
      signal,
    })
    assert.ok(response.ok, name + ' HTTP ' + response.status)
    const body = await response.text()
    const { result, error } = JSON.parse(
      body.match(/^data: (.+)$/m)?.[1] ?? body,
    )
    assert.ok(
      result && !result.isError,
      name +
        ' ' +
        (args.id ?? '') +
        ': ' +
        (error?.message ?? result?.content?.[0]?.text),
    )
    return result.content.map(part => part.text).join('\n')
  }

  const list = await call('docs-list', {})
  let standalone = 0
  for (const entry of guides) {
    const path = entry.importPath
    const raw = readFileSync(path, 'utf8')
    const guide = resolveGuide({ path, content: raw })
    assert.ok(
      guide.content && guide.content !== raw,
      'Unresolved guide ' + path,
    )
    const unattached = entry.tags.includes('unattached-mdx')
    if (unattached) {
      standalone++
      assert.ok(
        guide.summary && list.includes('(' + entry.id + '): ' + guide.summary),
        'Missing docs-list summary: ' + entry.id,
      )
    }
    const key = unattached ? entry.id : entry.id.split('--')[0]
    const page = await call('docs-show', { id: key })
    assert.ok(
      page.includes(guide.content),
      'Missing expanded MDX in docs-show: ' + key,
    )
    assert.doesNotMatch(
      page,
      /<(DocsText|DocsState|Standard|DocsApi|ChoiceModes)\b|\?raw/,
      key,
    )
  }
  assert.ok(
    standalone && standalone < guides.length,
    'Expected standalone and attached MDX',
  )
  console.log(
    'Storybook MCP:',
    guides.length,
    'pages,',
    standalone,
    'standalone summaries',
  )
}

// Exercise the installed dev server. Static builds do not call the MDX adapter.
export async function checkStorybookMdx(guides) {
  assert.deepEqual(
    new Set(guides.map(entry => entry.importPath)),
    new Set(
      globSync('apps/storybook-ui/stories/**/*.mdx').map(
        path => './' + path.replaceAll('\\', '/'),
      ),
    ),
    'Built Storybook index differs from the UI Kit MDX pages',
  )
  const port = await freePort()
  const url = 'http://' + host + ':' + port
  const pkg = import.meta.resolve('storybook/package.json')
  const { bin, version } = JSON.parse(readFileSync(new URL(pkg), 'utf8'))
  const cli = fileURLToPath(new URL(bin, pkg))
  const child = spawn(
    process.execPath,
    [
      cli,
      'dev',
      '-c',
      'apps/storybook-ui/.storybook',
      '--ci',
      '--host',
      host,
      '--exact-port',
      '-p',
      String(port),
    ],
    {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        STORYBOOK_TARGET: 'dev',
        STORYBOOK_DISABLE_TELEMETRY: '1',
      },
    },
  )
  let log = ''
  for (const stream of [child.stdout, child.stderr])
    stream.on('data', chunk => {
      log = (log + chunk).slice(-2000)
    })
  const signal = AbortSignal.timeout(120000)
  const stopped = new Promise(resolve => child.once('close', resolve))
  const stop = () => child.kill('SIGKILL')
  process.once('exit', stop)
  try {
    await once(child, 'spawn')
    for (;;) {
      signal.throwIfAborted()
      if (child.exitCode !== null || child.signalCode)
        throw new Error('Storybook exited before startup')
      const response = await fetch(url + '/index.json', { signal }).catch(
        () => undefined,
      )
      if (response?.ok) {
        await response.json()
        break
      }
      await wait(200, undefined, { signal })
    }
    await checkPages(url, guides, signal)
  } catch (cause) {
    throw new Error(
      'Storybook ' +
        version +
        ' MCP compatibility check failed: ' +
        cause.message +
        '\n' +
        log,
      { cause },
    )
  } finally {
    process.off('exit', stop)
    stop()
    await stopped
  }
}
