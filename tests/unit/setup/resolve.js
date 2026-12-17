import { readFileSync } from 'node:fs'
import { importMapOf, mapped } from '../../../scripts/importMap.js'

// Mirrors how the browser resolves this project's imports: root-relative paths and the import map of index.html.
const root = new URL('../../../', import.meta.url)

const importMap = importMapOf(readFileSync(new URL('index.html', root), 'utf8'))

export function resolve(specifier, context, nextResolve) {
  const path = mapped(specifier, importMap) ?? specifier
  if (path.startsWith('/') && !path.startsWith('//'))
    return nextResolve(new URL(`.${path}`, root).href, context)

  return nextResolve(specifier, context)
}
