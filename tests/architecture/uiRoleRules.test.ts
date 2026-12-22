import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'
import { expect, it } from 'vitest'
import { currentUiRenders, directUiRenders } from './uiRoleRules'

it('DCMP18: база совпадает с местами прямого рендера, у каждой записи есть причина и этап', () => {
  const baseline = readFileSync(
    resolve('tests/architecture/uiRoleBaseline.txt'),
    'utf8',
  )
    .trim()
    .split(/\r?\n/)
  const sites = baseline.map(line => {
    const parts = line.split(' | ')
    expect(parts).toHaveLength(6)
    expect(parts[4]).toMatch(/^[1-7]$/)
    expect(parts[5]!.trim().length).toBeGreaterThan(8)
    return parts.slice(0, 4).join(' | ')
  })
  expect(currentUiRenders()).toEqual(sites)
}, 60000)

it('DCMP17: учитывает реэкспорт, псевдоним, JSX, createElement и регистрацию; fallback разрешён; внутренние части роли в её каталоге и производные кнопки, сами берущие роль, — не обход, а компонент кита вне списка обёрток — обход', () => {
  const root = resolve('libs').replaceAll('\\', '/')
  const fixture = new Map([
    [
      root + '/ui/locale/src/UiLocaleProvider.tsx',
      'export const UiLocaleProvider=()=>null; export const Badge=()=>null',
    ],
    [
      root + '/ui/popup/src/surface/PortalLanguage.tsx',
      'export const PortalLanguage=()=>null; export const Button=()=>null',
    ],
    [
      root + '/ui/other.tsx',
      'export const UiLocaleProvider=()=>null; export const PortalLanguage=()=>null',
    ],
    [
      root + '/ui/language.tsx',
      `import {UiLocaleProvider as Locale, Badge} from './locale/src/UiLocaleProvider'
    import {PortalLanguage, Button} from './popup/src/surface/PortalLanguage'
    import {UiLocaleProvider as Other, PortalLanguage as Another} from './other'
    export function Panel(){return <Locale><PortalLanguage><Badge/><Button/><Other/><Another/></PortalLanguage></Locale>}`,
    ],
    [
      root + '/ui/calendar/src/time/TimeField.tsx',
      'export function TimeField(){return null}',
    ],
    [
      root + '/plugins/calendar/src/controls.tsx',
      `import { TimeField } from '../../../ui/calendar/src/time/TimeField'
      function Clock({control}:any){
        if(control) return <ProductClock control={undefined}/>
        return <TimeField/>
      }
      function Other(){return <TimeField/>}`,
    ],
    [
      root + '/ui/checkbox/src/Checkbox.tsx',
      'export const Checkbox = () => null',
    ],
    [
      root + '/ui/barrel.ts',
      "export {Checkbox as Check} from './checkbox/src/Checkbox'",
    ],
    [
      root + '/ui/make.ts',
      'export function createElement(target: unknown) {return target}',
    ],
    [
      root + '/ui/checkbox/src/CheckboxIcon.tsx',
      'export const CheckboxIcon = () => null',
    ],
    [
      root + '/ui/checkbox/src/Inner.tsx',
      `import {CheckboxIcon} from './CheckboxIcon'
       export const Inner = () => <CheckboxIcon />`,
    ],
    [
      root + '/grid/rendering/src/controls/ToolbarButton/ToolbarButton.tsx',
      `declare function useUiComponent(role:string, fallback:unknown): any
       export const ToolbarButton = () => { const B = useUiComponent('ToolbarButton', null); return <B /> }`,
    ],
    [
      root + '/ui/alert/src/Alert.tsx',
      `declare function useUiComponent(role:string, fallback:unknown): any
       export const Alert = () => { const B = useUiComponent('IconButton', null); return <B /> }`,
    ],
    [
      root + '/ui/popup/src/menu/MenuParts.tsx',
      `declare function useOptionalUiComponent(role:string):any
      export function MenuSurface(){useOptionalUiComponent('MenuSurface');return <PopupSurface/>}
      export function MenuRow(){useOptionalUiComponent('MenuItemContent');return <PopupItem/>}
      export function MenuGroup(){useOptionalUiComponent('MenuGroupLabel');return <PopupGroup/>}
      export function PopupSurface(){return null}
      export function PopupGroup(){return null}
      export function PopupItem(){return null}
      export function Bypass(){return <><PopupSurface/><PopupGroup/><PopupItem/></>}`,
    ],
    [
      root + '/ui/wrappers.tsx',
      `import {ToolbarButton} from '../grid/rendering/src/controls/ToolbarButton/ToolbarButton'
       import {Alert} from './alert/src/Alert'
       export const panel = [<ToolbarButton />, <Alert />]`,
    ],
    [
      root + '/ui/popup/src/popover/Popover.tsx',
      `function Content(){return useOptionalUiComponent('MenuSurface')}
       export const Popover=Object.assign(Root,{Content})`,
    ],
    [
      root + '/ui/consumer.tsx',
      `import {Check as Product} from './barrel'
       import {Popover} from './popup/src/popover/Popover'
       export const unverified=<Popover/>
       import {createElement as element} from './make'
       declare function useUiComponent(role:string, fallback:unknown): any
       const Resolved = useUiComponent('Checkbox',Product)
       export const demo = [<Product />,element(Product),{component:Product},<Resolved />]`,
    ],
  ])
  const program = fixtureProgram(fixture)
  expect(
    directUiRenders(program, [
      program.getSourceFile(root + '/ui/language.tsx')!,
    ]),
  ).toEqual([
    'ui/language.tsx | Panel | Badge | ui/locale/src/UiLocaleProvider.tsx',
    'ui/language.tsx | Panel | Button | ui/popup/src/surface/PortalLanguage.tsx',
    'ui/language.tsx | Panel | PortalLanguage | ui/other.tsx',
    'ui/language.tsx | Panel | UiLocaleProvider | ui/other.tsx',
  ])
  const clocks = 'plugins/calendar/src/controls.tsx'
  expect(
    directUiRenders(program, [program.getSourceFile(root + '/' + clocks)!]),
  ).toEqual([
    clocks + ' | Clock | TimeField | ui/calendar/src/time/TimeField.tsx',
    clocks + ' | Other | TimeField | ui/calendar/src/time/TimeField.tsx',
  ])
  const menuFile = 'ui/popup/src/menu/MenuParts.tsx'
  expect(
    directUiRenders(program, [program.getSourceFile(root + '/' + menuFile)!]),
  ).toEqual(
    ['PopupGroup', 'PopupItem', 'PopupSurface'].map(name =>
      [menuFile, 'Bypass', name, menuFile].join(' | '),
    ),
  )
  expect(
    directUiRenders(program, [
      program.getSourceFile(root + '/ui/consumer.tsx')!,
    ]),
  ).toEqual([
    ...Array(3).fill(
      'ui/consumer.tsx | demo | Checkbox | ui/checkbox/src/Checkbox.tsx',
    ),
    'ui/consumer.tsx | unverified | Popover | ui/popup/src/popover/Popover.tsx',
  ])
  expect(
    directUiRenders(program, [
      program.getSourceFile(root + '/ui/checkbox/src/Inner.tsx')!,
      program.getSourceFile(root + '/ui/wrappers.tsx')!,
    ]),
  ).toEqual(['ui/wrappers.tsx | panel | Alert | ui/alert/src/Alert.tsx'])
})
it('UIKB20: lazy Tooltip and Bubble resolve only their own context and hook', () => {
  const imports = (role: string, hook: string) =>
    `import {${hook} as read} from '../../roles/src/useRoleComponent'
     import {${role}Context as context} from '../../${role.toLowerCase()}/src/${role}Context'`
  const required = 'useRoleComponent'
  const optional = 'useOptionalRoleComponent'
  for (const [bubble, tooltip, valid] of [
    [imports('Bubble', required), imports('Tooltip', optional), true],
    [imports('Tooltip', required), imports('Bubble', optional), false],
    [imports('Bubble', optional), imports('Tooltip', required), false],
  ] as const) {
    const root = resolve('libs').replaceAll('\\', '/')
    const sources = new Map([
      [
        root + '/ui/roles/src/useRoleComponent.ts',
        'export function useOptionalRoleComponent() {} export function useRoleComponent() {}',
      ],
      [
        root + '/ui/tooltip/src/TooltipContext.ts',
        'export const TooltipContext = {}',
      ],
      [
        root + '/ui/bubble/src/BubbleContext.ts',
        'export const BubbleContext = {}',
      ],
      [
        root + '/ui/bubble/src/Bubble.tsx',
        `${bubble}
export const Bubble=()=>read(context)`,
      ],
      [
        root + '/ui/tooltip/src/Tooltip.tsx',
        `const Popup=preloadable(()=>import('./TooltipImpl').then(m=>m.default))
export const Tooltip=()=> <Popup.Component/>`,
      ],
      [
        root + '/ui/tooltip/src/TooltipImpl.tsx',
        `${tooltip}
const Surface=()=>read(context)
export default Surface`,
      ],
      [
        root + '/ui/consumer.tsx',
        `import {Tooltip} from './tooltip/src/Tooltip'
import {Bubble} from './bubble/src/Bubble'
export const demo=<><Bubble/><Tooltip/></>`,
      ],
    ])
    const program = fixtureProgram(sources)
    expect(
      directUiRenders(program, [
        program.getSourceFile(root + '/ui/consumer.tsx')!,
      ]),
    ).toEqual(
      valid
        ? []
        : [
            'ui/consumer.tsx | demo | Bubble | ui/bubble/src/Bubble.tsx',
            'ui/consumer.tsx | demo | Tooltip | ui/tooltip/src/Tooltip.tsx',
          ],
    )
  }
})

it('UIKB25: Popover.Content must read its own surface from the Popup module', () => {
  const root = resolve('libs').replaceAll('\\', '/')
  for (const [module, name, valid] of [
    ['PopoverSurfaceContext', 'PopoverSurfaceContext', true],
    ['PopoverSurfaceContext', 'MenuSurfaceContext', false],
    ['other', 'PopoverSurfaceContext', false],
  ] as const) {
    const program = fixtureProgram(
      new Map([
        [
          root + '/ui/popup/src/popover/' + module + '.ts',
          'export const ' + name + ' = {}',
        ],
        [
          root + '/ui/popup/src/popover/Popover.tsx',
          `import {useContext as read} from 'react'
        import {${name} as Surface} from './${module}'
        function Content(){ return read(Surface) }
        export const Popover = Object.assign(Root, {Content})`,
        ],
        [
          root + '/ui/consumer.tsx',
          "import {Popover} from './popup/src/popover/Popover'; export const demo = <Popover/>",
        ],
      ]),
    )
    expect(
      directUiRenders(program, [
        program.getSourceFile(root + '/ui/consumer.tsx')!,
      ]),
    ).toEqual(
      valid
        ? []
        : [
            'ui/consumer.tsx | demo | Popover | ui/popup/src/popover/Popover.tsx',
          ],
    )
  }
})

it('UIKB28: menu primitives require their matching role even with aliased imports', () => {
  const root = resolve('libs').replaceAll('\\', '/')
  const file = 'ui/popup/src/menu/MenuParts.tsx'
  for (const valid of [true, false]) {
    const sources = new Map([
      [
        root + '/ui/roles/src/useRoleComponent.ts',
        'export function useOptionalRoleComponent() {}',
      ],
      [
        root + '/' + file,
        `import {useContext as read} from 'react'
        import {useOptionalRoleComponent as optional} from '../../../roles/src/useRoleComponent'
        import {MenuSurfaceContext as Surface} from './MenuSurfaceContext'
        import {PopoverSurfaceContext as Panel} from './PopoverSurfaceContext'
        import {MenuGroupLabelContext as Label} from './MenuGroupLabelContext'
        import {MenuItemContentContext as Item} from './MenuItemContentContext'
        export function PopupSurface(){return null}
        export function PopupGroup(){return null}
        export function PopupItem(){return null}
        export function MenuSurface(){read(${valid ? 'Surface' : 'Panel'});return <PopupSurface/>}
        export function MenuGroup(){optional(${valid ? 'Label' : 'Item'});return <PopupGroup/>}
        export function MenuRow(){optional(${valid ? 'Item' : 'Label'});return <PopupItem/>}`,
      ],
    ])
    for (const role of [
      'MenuSurface',
      'PopoverSurface',
      'MenuGroupLabel',
      'MenuItemContent',
    ]) {
      sources.set(
        root + '/ui/popup/src/menu/' + role + 'Context.ts',
        'export const ' + role + 'Context = {}',
      )
    }
    const program = fixtureProgram(sources)
    expect(
      directUiRenders(program, [program.getSourceFile(root + '/' + file)!]),
    ).toEqual(
      valid
        ? []
        : [
            [file, 'MenuGroup', 'PopupGroup', file].join(' | '),
            [file, 'MenuRow', 'PopupItem', file].join(' | '),
            [file, 'MenuSurface', 'PopupSurface', file].join(' | '),
          ],
    )
  }
})

it('UIKB31: PopupEmptyState must read the compact search role', () => {
  const root = resolve('libs').replaceAll('\\', '/')
  for (const role of ['EmptyState', 'LoadMoreErrorContent']) {
    const program = fixtureProgram(
      new Map([
        [
          root + '/ui/roles/src/useRoleComponent.ts',
          'export function useRoleComponent() {}',
        ],
        [
          root + '/ui/stub/src/' + role + 'Context.ts',
          'export const ' + role + 'Context = {}',
        ],
        [
          root + '/ui/popup/src/results/PopupEmptyState.tsx',
          `import {useRoleComponent as read} from '../../../roles/src/useRoleComponent'
        import {${role}Context as Context} from '../../../stub/src/${role}Context'
        export function PopupEmptyState(){return read(Context, Stock)}`,
        ],
        [
          root + '/ui/consumer.tsx',
          "import {PopupEmptyState} from './popup/src/results/PopupEmptyState'; export const demo = <PopupEmptyState/>",
        ],
      ]),
    )
    expect(
      directUiRenders(program, [
        program.getSourceFile(root + '/ui/consumer.tsx')!,
      ]),
    ).toEqual(
      role === 'EmptyState'
        ? []
        : [
            'ui/consumer.tsx | demo | PopupEmptyState | ui/popup/src/results/PopupEmptyState.tsx',
          ],
    )
  }
})

function fixtureProgram(fixture: Map<string, string>) {
  const options = {
    jsx: ts.JsxEmit.Preserve,
    noLib: true,
    types: [],
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
  }
  const host = ts.createCompilerHost(options)
  host.fileExists = p => fixture.has(p.replaceAll('\\', '/'))
  host.readFile = p => fixture.get(p.replaceAll('\\', '/'))
  return ts.createProgram([...fixture.keys()], options, host)
}

it('UIKB17: derived buttons must read IconButton through the kit resolver', () => {
  const root = resolve('libs').replaceAll('\\', '/')
  for (const [hook, role, valid] of [
    ['useRoleComponent', 'IconButton', true],
    ['useRoleComponent', 'Button', false],
    ['other', 'IconButton', false],
  ] as const) {
    const program = fixtureProgram(
      new Map([
        [
          root + '/ui/roles/src/' + hook + '.ts',
          'export function useRoleComponent() {}',
        ],
        [
          root +
            '/ui/' +
            (role === 'IconButton' ? 'icon-button' : 'button') +
            '/src/' +
            role +
            'Context.ts',
          'export const ' + role + 'Context = {}',
        ],
        [
          root + '/grid/rendering/src/controls/ExpandButton.tsx',
          `import {useRoleComponent as read} from '../../../../ui/roles/src/${hook}'
        import {${role}Context as Ctx} from '../../../../ui/${role === 'IconButton' ? 'icon-button' : 'button'}/src/${role}Context'
        export const ExpandButton = () => read(Ctx)`,
        ],
        [
          root + '/ui/consumer.tsx',
          "import {ExpandButton} from '../grid/rendering/src/controls/ExpandButton'; export const demo = <ExpandButton/>",
        ],
      ]),
    )
    expect(
      directUiRenders(program, [
        program.getSourceFile(root + '/ui/consumer.tsx')!,
      ]),
    ).toEqual(
      valid
        ? []
        : [
            'ui/consumer.tsx | demo | ExpandButton | grid/rendering/src/controls/ExpandButton.tsx',
          ],
    )
  }
})

it('UIKB14: only the React hook and the actual Skeleton context resolve the role', () => {
  const root = resolve('libs').replaceAll('\\', '/')
  for (const [hook, source, name, valid] of [
    ['react', './SkeletonContext', 'SkeletonContext', true],
    ['react', './SkeletonContext', 'OtherContext', false],
    ['react', './other', 'SkeletonContext', false],
    ['./other', './SkeletonContext', 'SkeletonContext', false],
  ] as const) {
    const program = fixtureProgram(
      new Map([
        [
          root + '/ui/skeleton/src/SkeletonContext.ts',
          'export const SkeletonContext = {}; export const OtherContext = {}',
        ],
        [
          root + '/ui/skeleton/src/other.ts',
          'export const SkeletonContext = {}; export const useContext = () => null',
        ],
        [
          root + '/ui/skeleton/src/Skeleton.tsx',
          `import {useContext as read} from '${hook}'
        import {${name} as Ctx} from '${source}'
        export const Skeleton = () => read(Ctx)`,
        ],
        [
          root + '/ui/consumer.tsx',
          "import {Skeleton} from './skeleton/src/Skeleton'; export const demo = <Skeleton/>",
        ],
      ]),
    )
    expect(
      directUiRenders(program, [
        program.getSourceFile(root + '/ui/consumer.tsx')!,
      ]),
    ).toEqual(
      valid
        ? []
        : ['ui/consumer.tsx | demo | Skeleton | ui/skeleton/src/Skeleton.tsx'],
    )
  }
})

it('grid searches must opt into the Field adapter', () => {
  const root = resolve('libs').replaceAll('\\', '/')
  const program = fixtureProgram(
    new Map([
      [
        root + '/ui/field/src/control/FieldContext.ts',
        'export const FieldContext={}',
      ],
      [
        root + '/ui/field/src/search/SearchField.tsx',
        "import {useContext} from 'react'; import {FieldContext} from '../control/FieldContext'; export const SearchField=()=>useContext(FieldContext)",
      ],
      [
        root + '/plugins/search.tsx',
        "import {SearchField as Query} from '../ui/field/src/search/SearchField'; export const ok=<Query gridField/>;export const plain=<Query/>;export const off=<Query gridField={false}/>",
      ],
    ]),
  )
  expect(
    directUiRenders(program, [
      program.getSourceFile(root + '/plugins/search.tsx')!,
    ]),
  ).toEqual(
    ['off', 'plain'].map(
      name =>
        'plugins/search.tsx | ' +
        name +
        ' | SearchField | ui/field/src/search/SearchField.tsx',
    ),
  )
})
