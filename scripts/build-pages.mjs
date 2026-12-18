import { build } from 'vite'
import { fileURLToPath } from 'node:url'
import { writeFile } from 'node:fs/promises'
const project = rel => fileURLToPath(new URL('../'+rel,import.meta.url))
const api = 'https://chon-pc-hlc-chiendesk.gauzyspool33.chatgpt.site/api/prices?'
await build({
  configFile:false,
  root:project('pages'),
  publicDir:project('public'),
  base:'./',
  plugins:[{
    name:'passpc-pages',
    enforce:'pre',
    transform(code, id) {
      if (id===project('app/selector.ts')) return code.replace("'/cases/'","'./cases/'")
      if (id===project('app/page.tsx')) return code.replace('src="/favicon.svg"','src="./favicon.svg"')
      if (id===project('app/usePrices.ts')) return code.replace("'/api/prices?'",JSON.stringify(api))
    }
  }],
  build:{ outDir:project('docs'),emptyOutDir:true, sourcemap:false, target:'es2021' }
})
await writeFile(project('docs/.nojekyll'),'\n')
