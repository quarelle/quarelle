import { createHash } from 'node:crypto'
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  appendFileSync,
  rmSync,
} from 'node:fs'
import { dirname, relative } from 'node:path'
import {
  BaseSequencer,
  type Reporter,
  type TestModule,
  type TestSpecification,
} from 'vitest/node'
import { shardPlan } from './shardPlan.ts'

// Storybook adds this field at runtime to the otherwise generic Vitest metadata.
function storyId(meta: object) {
  return 'storyId' in meta && typeof meta.storyId === 'string'
    ? meta.storyId
    : undefined
}

function key(file: Pick<TestSpecification, 'project' | 'moduleId'>) {
  return (
    file.project.name +
    ':' +
    relative(process.cwd(), file.moduleId).replaceAll('\\', '/')
  )
}

export class TimedSequencer extends BaseSequencer {
  override async shard(files: TestSpecification[]) {
    const shard = this.ctx.config.shard
    if (!shard) return files
    const { files: weights } = JSON.parse(
      readFileSync(process.env.QUARELLE_TIMING_PROFILE!, 'utf8'),
    )
    const owners = shardPlan(files.map(key), weights, shard.count)
    const selected = files.filter(file => owners.get(key(file)) === shard.index)
    // Every process receives the same inventory before slicing. Record it for merge.
    writeFileSync(
      process.env.QUARELLE_TIMING_OUTPUT! + '.plan.json',
      JSON.stringify({
        digest: createHash('sha256')
          .update(JSON.stringify([...owners]))
          .digest('hex'),
        size: owners.size,
        part: shard.index,
        selected: selected.map(key).sort(),
      }),
    )
    return selected
  }
}

export function timingReporter(output: string): Reporter {
  const start = Date.now()
  const partial = output + '.partial.jsonl'
  let planned: string[] = []
  const describeFile = (file: TestModule) => {
    const d = file.diagnostic()
    return {
      key: key(file),
      state: file.state(),
      setupMs: d.setupDuration,
      importMs: d.collectDuration,
      testMs: d.duration,
      cases: Array.from(file.children.allTests(), t => ({
        name: t.fullName,
        storyId: storyId(t.meta()),
        state: t.result().state,
        attempts: (t.diagnostic()?.retryCount ?? 0) + 1,
        failures: t.result().errors?.map(e => ({
          name: e.name,
          message: e.message,
          stack: e.stack,
        })),
        ms: t.diagnostic()?.duration,
      })),
    }
  }
  return {
    onTestRunStart(specs) {
      planned = specs.map(key).sort()
      mkdirSync(dirname(output), { recursive: true })
      rmSync(output, { force: true })
      writeFileSync(partial, '')
    },
    onTestModuleEnd(file) {
      appendFileSync(partial, JSON.stringify(describeFile(file)) + '\n')
    },
    onTestRunEnd(modules, errors, reason) {
      const files = modules.map(describeFile)
      writeFileSync(
        output + '.tmp',
        JSON.stringify({
          runner: process.env.GITHUB_ACTIONS
            ? 'github'
            : process.env.QUARELLE_DOCKER
              ? 'docker'
              : 'local',
          reason,
          unhandled: errors.map(e => ({
            name: e.name,
            message: e.message,
            stack: e.stack,
          })),
          errors: errors.length,
          planned,
          elapsedMs: Date.now() - start,
          files,
        }),
      )
      renameSync(output + '.tmp', output)
      rmSync(partial, { force: true })
    },
  }
}

export function suiteTimings(suite: string) {
  const dir = process.env.QUARELLE_TIMING_DIR
  return dir
    ? {
        reporters: [
          'default' as const,
          timingReporter(dir + '/' + suite + '.json'),
        ],
      }
    : {}
}
