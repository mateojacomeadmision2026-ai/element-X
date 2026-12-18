import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
const root = 'dist/'
const files = readdirSync(root, { recursive: true })
  .filter((file) => file !== 'sw.js' && !file.startsWith('gallery/') && statSync(root + file).isFile())
  .sort()
const hash = createHash('sha256')
for (const file of files) hash.update(file).update(readFileSync(root + file))
const template = readFileSync('scripts/sw.template.js', 'utf8')
hash.update(template)
const id = hash.digest('hex').slice(0, 14)
writeFileSync(
  root + 'sw.js',
  template.replace('__VERSION__', id).replace('__FILES__', JSON.stringify(files)),
)
console.log('Offline', id, files.length, 'archivos')
