import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build, preview } from 'vite'

// ADR 0465. Run while only core and core-runtime are installed.
export async function buildAdapterConsumer(root) {
  writeFileSync(
    join(root, 'adapters.html'),
    '<div id="app"></div><script type="module" src="/adapters.jsx"></script>',
  )
  writeFileSync(
    join(root, 'adapters.jsx'),
    `
import React, {forwardRef, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {createPortal} from 'react-dom'
import {DataGrid,useCreateTable,useUiComponent} from '@quarelle/core'

const ProductCheckbox = forwardRef(({label,checked,onCheckedChange},ref)=>
 <input type="checkbox" ref={ref} aria-label={label} checked={checked}
 onChange={event=>onCheckedChange(event.target.checked,event.nativeEvent)} />)
const Fallback = forwardRef(({label,checked,onCheckedChange},ref)=>
 <button ref={ref} aria-pressed={checked} onClick={event=>onCheckedChange(!checked,event.nativeEvent)}>{label}</button>)
function PluginOption({label}){
 const Checkbox=useUiComponent('Checkbox',Fallback)
 const [checked,setChecked]=useState(false)
 const ref=useRef(null)
 return <><button onClick={()=>ref.current.focus()}>Focus {label}</button>
 <Checkbox label={label} ref={ref} checked={checked} onCheckedChange={setChecked}/></>
}
function Toolbar(){
 return <PluginOption label="Inline"/>
}
function PortalToolbar(){
 return createPortal(<PluginOption label="Portal"/>,document.body)
}
const columns=[{accessorKey:'name',header:'Name'}]
const data=[{name:'Order'}]
function Grid({components,toolbar}){
 const table=useCreateTable({columns,data,enableToolbar:true})
 return <DataGrid table={table} toolbar={toolbar} components={components} height={220}/>
}
createRoot(document.getElementById('app')).render(<>
 <Grid toolbar={PortalToolbar} components={{Checkbox:ProductCheckbox}}/>
 <Grid toolbar={Toolbar}/>
</>)
`,
  )
  const result = await build({
    root,
    configFile: false,
    logLevel: 'error',
    build: {
      outDir: 'adapter-dist',
      rollupOptions: { input: join(root, 'adapters.html') },
    },
  })
  const modules = result.output
    .flatMap(chunk => (chunk.type === 'chunk' ? chunk.moduleIds : []))
    .map(id => id.replaceAll('\\', '/'))
  assert.ok(modules.some(id => id.includes('/@quarelle/core/')))
  for (const id of modules)
    assert.doesNotMatch(
      id,
      /\/@quarelle\/(?:plugins|plugins-runtime|ui|tessera)\//,
    )
}

export async function checkAdapterConsumer(root, browser) {
  const server = await preview({
    root,
    configFile: false,
    build: { outDir: 'adapter-dist' },
    preview: { host: '127.0.0.1', port: 0 },
  })
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(8000)
    const errors = []
    page.on('pageerror', err => errors.push(err.message))
    await page.goto(server.resolvedUrls.local[0] + 'adapters.html')
    const product = page.getByRole('checkbox', { name: 'Portal' })
    const fallback = page.getByRole('button', { name: 'Inline', exact: true })
    await page.getByText('Focus Portal', { exact: true }).click()
    assert.ok(
      await product.evaluate(el => el === el.ownerDocument.activeElement),
    )
    await product.press('Space')
    assert.ok(await product.isChecked())
    assert.equal(await fallback.getAttribute('aria-pressed'), 'false')
    await fallback.click()
    assert.equal(await fallback.getAttribute('aria-pressed'), 'true')
    assert.ok(await product.isChecked())
    assert.deepEqual(errors, [])
    await page.close()
    console.log('Packed core adapters: portal, ref and isolated fallback OK')
  } finally {
    await server.close()
  }
}
