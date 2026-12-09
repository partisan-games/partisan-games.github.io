// Copies the site's header, ui/siteHeader.html, into every page between its <!-- site-header --> marks; `npm start` runs it first.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const marked = /<!-- site-header -->[\s\S]*?<!-- \/site-header -->/

/** The pages that carry the header. */
export const pages = ['index.html', 'art/index.html', ...readdirSync(join(root, 'pages')).filter(name => name.endsWith('.html')).map(name => `pages/${name}`)]
  .filter(page => marked.test(readFileSync(join(root, page), 'utf8')))

/** The header as a page carries it, between its marks. */
export const headerBlock = () => `<!-- site-header -->${readFileSync(join(root, 'ui/siteHeader.html'), 'utf8').trim()}<!-- /site-header -->`

if (process.argv[1] === fileURLToPath(import.meta.url))
  for (const page of pages) {
    const path = join(root, page), html = readFileSync(path, 'utf8')
    const copied = html.replace(marked, headerBlock())
    if (copied !== html) writeFileSync(path, copied)
  }
