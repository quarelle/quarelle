import assert from 'node:assert/strict'
import { posix } from 'node:path'
import { parse } from 'postcss'
import {
  allowsSourceDependency,
  readSourceProjects,
} from './sourceProjects.mjs'

const projects = readSourceProjects()
const owner = path => projects.find(p => path.startsWith(p.root + '/src/'))

export function checkCssBoundaries(file, text) {
  const targets = []
  const from = owner(file)
  assert.ok(from, file)
  function check(spec) {
    const target = posix.join(posix.dirname(file), spec.split(/[?#]/)[0])
    targets.push(target)
    const to = owner(target)
    assert.ok(spec.startsWith('.') && to, file + ' -> ' + spec)
    if (from === to) return
    const entry = target.slice(to.root.length + 5)
    if (
      file === 'libs/ui/theme/src/theme.css' &&
      to.tags.includes('scope:ui') &&
      entry === 'tokens.css'
    )
      return
    assert.ok(
      allowsSourceDependency(from, to) && to.entries.includes(entry),
      file + ' -> ' + target,
    )
  }
  const css = parse(text, { from: file })
  if (file.startsWith('libs/grid/') || file.startsWith('libs/plugins/')) {
    css.walkDecls(/^font-(weight|size)$/, decl => {
      assert.doesNotMatch(
        decl.value,
        /^\d/,
        file + ': use a typography token for ' + decl.prop,
      )
    })
  }
  css.walkAtRules(/^import$/i, rule => {
    const spec = rule.params.match(/^(?:url\(\s*)?["']?([^"'\s)]+)/i)?.[1]
    assert.ok(spec, file)
    check(spec)
  })
  css.walkDecls(/^(?:composes|compose-with)$/i, decl => {
    const source = decl.value.split(/\s+from\s+/)[1]
    if (source && source !== 'global') check(source.replace(/^['"]|['"]$/g, ''))
  })
  return targets
}
