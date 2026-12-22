// Пакет глазами потребителя (ADR 0091, EV7–EV9): архив `pnpm pack` проверяют publint и
// arethetypeswrong, поля для реестра на месте (ADR 0103, CI12), входы `dist` начинаются
// с `'use client'`, а приложения-фикстуры во временной папке ставят архив из npm и
// проходят типы, сборку и запуск в Node.
// Запуск: после `pnpm run build` — `pnpm run check:package` (нужна сеть).

import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  readFileSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { publint } from 'publint'
import { formatMessage } from 'publint/utils'

import { FIXTURES, missingMetadata, missingUseClient } from './packageChecks.ts'

import { packageNames } from '../workspace/workspacePackages.ts'
const workspace = process.cwd()
const failures = []
const run = (command, args, cwd) =>
  execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
  })

const work = mkdtempSync(join(tmpdir(), 'quarelle-check-package-'))
try {
  const archives = {}
  for (const name of packageNames) {
    const root = join(workspace, 'packages', name)
    const dest = join(work, name)
    mkdirSync(dest)
    // Архив — то, что получит потребитель.
    run('pnpm', ['pack', '--pack-destination', dest], root)
    const tarball = join(
      dest,
      readdirSync(dest).find(file => file.endsWith('.tgz')),
    )

    archives['@quarelle/' + name] = 'file:' + tarball.split('\\').join('/')
    const metadata = missingMetadata(root)
    if (metadata.length > 0) {
      failures.push(`${name}: нет полей пакета: ${metadata.join(', ')}`)
    }

    const directives = missingUseClient(resolve(root, 'dist'))
    if (directives.length > 0) {
      failures.push(`${name}: без 'use client': ${directives.join(', ')}`)
    }

    const { messages, pkg } = await publint({ pkgDir: root, pack: 'pnpm' })
    for (const message of messages.filter(m => m.type !== 'suggestion')) {
      failures.push(`${name}: publint: ${formatMessage(message, pkg)}`)
    }

    try {
      // CSS and runtime-only bridges are exercised by Vite and Node, not TypeScript.
      const { exports } = JSON.parse(
        readFileSync(join(root, 'package.json'), 'utf8'),
      )
      const entries = Object.keys(exports).filter(
        key => !key.startsWith('./internal') || exports[key].types,
      )
      run(
        'pnpm',
        [
          'exec',
          'attw',
          tarball,
          '--profile',
          'esm-only',
          '--entrypoints',
          ...entries,
        ],
        workspace,
      )
    } catch (error) {
      failures.push(
        `${name}: arethetypeswrong:\n${error.stdout ?? error.message}`,
      )
    }
  }
  for (const fixture of FIXTURES) {
    const dir = join(work, fixture.name)
    mkdirSync(dir)
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify(
        {
          name: `fixture-${fixture.name}`,
          private: true,
          type: 'module',
          dependencies: {
            ...fixture.dependencies,
            ...Object.fromEntries(
              Object.entries(archives).filter(
                ([id]) => !id.endsWith('-runtime'),
              ),
            ),
          },
          overrides: Object.fromEntries(
            Object.entries(archives).filter(([id]) => id.endsWith('-runtime')),
          ),
        },
        null,
        2,
      ),
    )
    for (const [file, content] of Object.entries(fixture.files)) {
      writeFileSync(join(dir, file), content)
    }
    try {
      run(
        'npm',
        [
          'install',
          '--ignore-scripts',
          '--no-audit',
          '--no-fund',
          '--loglevel=error',
        ],
        dir,
      )
    } catch (error) {
      failures.push(
        `${fixture.name}: npm install\n${error.stderr ?? error.message}`,
      )
      continue
    }
    for (const [command, ...args] of fixture.commands) {
      try {
        run(command, args, dir)
        console.log(`✓ ${fixture.name}: ${[command, ...args].join(' ')}`)
      } catch (error) {
        failures.push(
          `${fixture.name}: ${[command, ...args].join(' ')}\n${error.stdout ?? ''}${error.stderr ?? error.message}`,
        )
      }
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}

if (failures.length > 0) {
  console.error(`[check-package] ${failures.length} проблем:\n`)
  for (const failure of failures) console.error(`${failure}\n`)
  process.exit(1)
}
console.log(
  `[check-package] OK — publint, arethetypeswrong, 'use client', фикстуры: ${FIXTURES.map(f => f.name).join(', ')}`,
)
