import { cp, mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const site = resolve(root, 'cobalt')
const output = resolve(root, 'dist')

// Cobalt ships native ES modules and relative URLs, including under /portfolio-2026/.
await readFile(resolve(site, 'index.html'))
await mkdir(output, { recursive: true })
await cp(site, output, { recursive: true })
console.log('Built Cobalt in dist/')
