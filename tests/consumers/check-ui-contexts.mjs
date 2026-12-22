// UIKB2. The UI components are imported by the application before the grid
// chunk exists. Only the lazy module knows about the DataGrid providers.
import assert from 'node:assert/strict'

export async function buildContextFixture(write, bundle) {
  write(
    'context-grid.jsx',
    `
    import React from 'react'
    import { DataGrid, useCreateTable } from '@quarelle/core'
    const data=[{name:'Order'}]
    export default function Grid({host,Header,locale,adapter}) {
      const columns=React.useMemo(()=>[{id:'name',accessorKey:'name',header:Header}], [Header])
      const table=useCreateTable({data,columns,locale,enableToolbar:false})
      return <div style={{height:180}}>
        <DataGrid table={table} portalContainer={host} components={{Skeleton:adapter}}/>
      </div>
    }
  `,
  )
  await bundle(
    'contexts',
    `
    import {createRoot} from 'react-dom/client'
    import {createPortal} from 'react-dom'
    import {Bubble,Skeleton,UiLocaleProvider,UiPortalProvider,useUiPortalContainer} from '@quarelle/ui'
    const Grid=React.lazy(()=>import('../context-grid'))
    const hosts=['app','first','second'].map(id=>{
      const host=document.body.appendChild(document.createElement('aside'))
      host.id=id
      return host
    })
    function Probe(){
      const host=useUiPortalContainer()
      return createPortal(<><Skeleton/><Bubble compact>{1300}</Bubble></>,host)
    }
    function Header(){return <>Name<Probe/></>}
    const First=()=> <span data-adapter="first"><Skeleton/></span>
    const Second=()=> <span data-adapter="second"><Skeleton/></span>
    function App(){
      const [show,setShow]=React.useState(false)
      const [swap,setSwap]=React.useState(false)
      return <UiLocaleProvider locale="de-DE"><UiPortalProvider value={hosts[0]}>
        <Probe/>
        <button onClick={()=>setShow(!show)}>Toggle</button>
        <button onClick={()=>setSwap(!swap)}>Swap</button>
        {show&&<React.Suspense fallback={null}>
          <Grid Header={Header} host={hosts[1]} locale="ru-RU" adapter={swap?Second:First}/>
          <Grid Header={Header} host={hosts[2]} locale="en-US" adapter={swap?First:Second}/>
        </React.Suspense>}
      </UiPortalProvider></UiLocaleProvider>
    }
    createRoot(document.querySelector('#contexts')).render(<App/>)
  `,
  )
}

export async function checkContexts(page) {
  await page.goto('/contexts/')
  async function check(id, locale, adapter) {
    const host = page.locator('#' + id)
    const skeleton = host.locator(
      adapter
        ? '[data-adapter="' + adapter + '"] [data-skeleton]'
        : '[data-skeleton]',
    )
    await skeleton.waitFor({ state: 'attached' })
    assert.equal(await host.locator('[data-skeleton]').count(), 1)
    assert.equal(await host.locator('[data-adapter]').count(), adapter ? 1 : 0)
    const expected = await page.evaluate(
      lang =>
        new Intl.NumberFormat(lang, {
          notation: 'compact',
          maximumFractionDigits: 1,
        }).format(1300),
      locale,
    )
    assert.ok(
      (await host.textContent()).startsWith(expected),
      id + ' expected ' + expected + ' got ' + (await host.textContent()),
    )
  }
  await check('app', 'de-DE')
  const toggle = page.getByText('Toggle', { exact: true })
  await toggle.click()
  await check('first', 'ru-RU', 'first')
  await check('second', 'en-US', 'second')
  await page.getByText('Swap', { exact: true }).click()
  await check('first', 'ru-RU', 'second')
  await check('second', 'en-US', 'first')
  await check('app', 'de-DE')
  await toggle.click()
  await page
    .locator('#first [data-skeleton],#second [data-skeleton]')
    .waitFor({ state: 'detached' })
  await check('app', 'de-DE')
}
