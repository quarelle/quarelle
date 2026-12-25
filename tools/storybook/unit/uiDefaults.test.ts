import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { checkUiDefaults } from '../../docs/ui-defaults.ts'

// Use an isolated source file so a negative test never rewrites the library.
function fixture(code: string) {
  const file = 'libs/ui/example.tsx'
  const options = { noLib: true, types: [], jsx: ts.JsxEmit.ReactJSX }
  const host = ts.createCompilerHost(options)
  host.getSourceFile = name =>
    name === file
      ? ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
      : undefined
  return ts.createProgram([file], options, host)
}

describe('UI Docs @defaultValue', () => {
  const api = { Example: { size: { defaultValue: '1' } } }
  const rule = [['example.tsx', 'Example', 'Example', 'size']] as const

  it('resolves constants and aliases only in the registered component', () => {
    const program = fixture(`
      const SIZE = 1
      function Other({size = 2}) {}
      const Example = memo(forwardRef(({size: local = SIZE}, ref) => null))
    `)
    expect(() => checkUiDefaults(program, api, rule)).not.toThrow()
  })

  it.each([
    ['size = 2', '≠ 2'],
    ["size = '1'", "≠ '1'"],
    ['size', 'missing initializer'],
    ['size = getSize()', 'unsupported getSize()'],
  ])(
    'reports %s instead of accepting an unrelated match',
    (binding, reason) => {
      const program = fixture(`
      function Example({${binding}}) {
        function Inner({size = 1}) {}
      }
    `)
      expect(() => checkUiDefaults(program, api, rule)).toThrow(reason)
    },
  )

  it('requires documentation even for false and empty strings', () => {
    const program = fixture("function Example({active=false, query=''}) {}")
    expect(() =>
      checkUiDefaults(program, { Example: {} }, [
        ['example.tsx', 'Example', 'Example', 'active query'],
      ]),
    ).toThrow(/Example.active.*missing.*false[\s\S]*Example.query.*missing.*''/)
  })

  it('reports the owner and line when a delay constant changes', () => {
    const program = fixture(`const DELAY = 250
      function Example({interactive=true,delay=interactive ? DELAY : 0}) {}`)
    expect(() =>
      checkUiDefaults(
        program,
        {
          Example: { delay: { defaultValue: 'interactive ? 150 : 0' } },
        },
        [['example.tsx', 'Example', 'Example', 'delay']],
      ),
    ).toThrow(/Example.delay.*150.*250.*example.tsx:2/)
  })

  it('checks both initialization and reset without using shadowed props', () => {
    const program = fixture(`
      function Example(props) {
        const initial = props.size ?? 1
        const reset = () => props.size ?? 2
        function unrelated(props) { return props.size ?? 3 }
      }`)
    expect(() => checkUiDefaults(program, api, rule)).toThrow(
      /≠ 2(?![\s\S]*≠ 3)/,
    )
  })
})
