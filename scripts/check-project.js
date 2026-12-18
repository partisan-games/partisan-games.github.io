// Checks what the browser would only report at runtime: broken imports, missing assets, menu entries without a scene,
// pages that reach a bare import, as `three`, without the import map that names it, models copied for a colour, and
// sources of a preparation.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { importMapDifferences, importMapOf, mapped } from './importMap.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sourceDirs = ['core', 'core3d', 'scenes', 'ui', 'pages', 'catalog']
const assetExtensions = 'png|jpe?g|gif|webp|svg|fbx|glb|gltf|obj|mtl|dae|md2|mp3|ogg|wav|m4a|bvh|ttf|otf|woff2?'

const problems = []
const toPosix = path => path.split(sep).join('/')
const report = (file, line, message) => problems.push(`${toPosix(relative(root, file))}:${line} ${message}`)

const listFiles = dir => readdirSync(dir).flatMap(name => {
  const path = join(dir, name)
  return statSync(path).isDirectory() ? listFiles(path) : [path]
})

const indexHtml = readFileSync(join(root, 'index.html'), 'utf8')
const importMap = importMapOf(indexHtml)

function resolveImport(specifier, fromFile) {
  const path = mapped(specifier, importMap)
  if (path) return join(root, path)
  if (specifier.startsWith('/')) return join(root, specifier)
  if (specifier.startsWith('.')) return resolve(dirname(fromFile), specifier)
  return null
}

const assets = listFiles(join(root, 'assets')).map(path => toPosix(relative(root, path)))
const assetExists = literal => {
  const path = literal.replace(/^\//, '').split('?')[0]
  return path.startsWith('assets/') ? assets.includes(path) : assets.some(asset => asset.endsWith(`/${path}`))
}

const importPattern = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/g
const assetPattern = new RegExp(`['"\`]([^'"\`\\s$]+\\.(?:${assetExtensions}))['"\`]`, 'gi')

const sourceFiles = sourceDirs
  .flatMap(dir => listFiles(join(root, dir)))
  .filter(file => /\.(js|html|css)$/.test(file))

for (const file of sourceFiles)
  readFileSync(file, 'utf8').split('\n').forEach((text, i) => {
    if (text.trim().startsWith('//')) return

    if (file.endsWith('.js'))
      for (const [, specifier] of text.matchAll(importPattern)) {
        const target = resolveImport(specifier.split('?')[0], file)
        if (!target) report(file, i + 1, `unknown import "${specifier}"`)
        else if (!existsSync(target)) report(file, i + 1, `import not found "${specifier}"`)
      }

    for (const [, literal] of text.matchAll(assetPattern))
      if (literal.includes('/') && !assetExists(literal)) report(file, i + 1, `asset not found "${literal}"`)
  })

/**
 * The names a module exports, and whether it has a default; one that passes on all of another's (`export *`) is
 * taken to export anything.
 */
const exportsOf = new Map()
function exportNames(file) {
  if (exportsOf.has(file)) return exportsOf.get(file)
  const text = readFileSync(file, 'utf8')
  const names = new Set()
  for (const [, name] of text.matchAll(/^export\s+(?:async\s+)?(?:const|let|var|function\*?|class)\s+([\w$]+)/gm)) names.add(name)
  for (const [, list] of text.matchAll(/^export\s*\{([^}]*)\}/gm))
    for (const part of list.split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop()
      if (name) names.add(name)
    }
  // names bound together by destructuring, as `export const { a, b } = ...`
  for (const [, list] of text.matchAll(/^export\s+const\s*\{([^}]*)\}/gm))
    for (const part of list.split(',')) names.add(part.trim().split(/\s*:\s*/).pop().split('=')[0].trim())
  const found = { names, default: /^export\s+default\b/m.test(text) || names.has('default'), all: /^export\s*\*\s*from/m.test(text) }
  exportsOf.set(file, found)
  return found
}

// a default or named import that its module does not export, which only the browser would report, and only when
// the page is opened
const bindingPattern = /^\s*import\s+([\w$]+)?\s*,?\s*(?:\{([^}]*)\})?\s*from\s*['"]([^'"]+)['"]/gm
for (const file of sourceFiles.filter(file => file.endsWith('.js'))) {
  const text = readFileSync(file, 'utf8')
  for (const match of text.matchAll(bindingPattern)) {
    const [, defaultName, list, specifier] = match
    const target = resolveImport(specifier, file)
    if (!target || !existsSync(target) || !target.endsWith('.js') || target.includes(`${sep}libs${sep}`)) continue
    const line = text.slice(0, match.index).split('\n').length
    const exported = exportNames(target)
    if (exported.all) continue
    if (defaultName && !exported.default) report(file, line, `"${specifier}" has no default export`)
    for (const part of (list ?? '').split(',')) {
      const name = part.trim().split(/\s+as\s+/)[0]
      if (name && !exported.names.has(name)) report(file, line, `"${specifier}" does not export "${name}"`)
    }
  }
}

const scenes = readdirSync(join(root, 'scenes')).filter(name => existsSync(join(root, 'scenes', name, 'Main.js')))
const menuPaths = new Set()
indexHtml.split('\n').forEach((text, i) => {
  // a cabinet on the home page, or a trial level's link among the links shown only in development
  for (const [, path] of text.matchAll(/(?:data-path="|href="\/#)([\w-]+)"/g)) {
    menuPaths.add(path)
    if (!scenes.includes(path)) report(join(root, 'index.html'), i + 1, `menu entry without scene "${path}"`)
  }
  // a coin slot without its mouth breaks the coin's flight into it (Arcade.coinPath)
  if (text.includes('class="arcade-coin"') && !text.includes('class="arcade-slot-mouth"'))
    report(join(root, 'index.html'), i + 1, 'coin slot without its mouth')
  for (const [, src] of text.matchAll(/src="(\/assets\/[^"]+)"/g))
    if (!assetExists(src)) report(join(root, 'index.html'), i + 1, `asset not found "${src}"`)
})

scenes
  .filter(scene => !menuPaths.has(scene))
  .forEach(scene => report(join(root, 'scenes', scene, 'Main.js'), 1, 'scene missing from the menu in index.html'))

/** The bare specifiers, as `three`, that a module reaches through its imports. */
const bareImports = new Map()
function reachedBare(file, seen = new Set()) {
  if (bareImports.has(file)) return bareImports.get(file)
  if (seen.has(file) || !existsSync(file)) return new Set()
  seen.add(file)
  const found = new Set()
  for (const [, specifier] of readFileSync(file, 'utf8').matchAll(importPattern))
    if (!/^[./]/.test(specifier)) found.add(specifier.split('/')[0])
    else for (const name of reachedBare(resolveImport(specifier, file), seen)) found.add(name)

  bareImports.set(file, found)
  return found
}

const htmlPages = ['index.html', ...readdirSync(join(root, 'pages')).filter(name => name.endsWith('.html')).map(name => `pages/${name}`)]
for (const page of htmlPages) {
  const html = readFileSync(join(root, page), 'utf8')
  const map = importMapOf(html)
  // every page's import map is the home page's, which the tests' resolver also reads
  for (const difference of map ? importMapDifferences(importMap, map) : [])
    report(join(root, page), 1, `import map ${difference} as in index.html`)
  const names = map ? Object.keys(map).map(name => name.replace(/\/$/, '')) : []
  const modules = [
    ...[...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map(([, src]) => join(root, src)),
    ...[...html.matchAll(importPattern)].map(([, specifier]) => resolveImport(specifier, join(root, page))),
  ].filter(Boolean)
  const missing = new Set(modules.flatMap(module => [...reachedBare(module)]).filter(name => !names.includes(name)))
  for (const name of missing) report(join(root, page), 1, `imports "${name}" without an import map for it`)
}

// the home page's cabinets show the games of games.js, in its order and with its years, titles, subtitles, genres and 2P tags
const { games } = await import(pathToFileURL(join(root, 'games.js')).href)
const cabinets = [...indexHtml.matchAll(/data-path="([^"]+)"[^>]*>\s*<h3><span class="arcade-year">([^<]*):<\/span>([^<]*)(?:<small class="arcade-subtitle">([^<]*)<\/small>)?<\/h3>\s*<div class="arcade-screen">.*?<span class="arcade-genre">([^<]*)<\/span>(<span class="arcade-players">2P<\/span>)?<\/span><\/div>/g)]
  .map(([, path, year, title, subtitle, genre, players]) => ({ path, year, title, subtitle, genre, players: players ? 2 : undefined }))
const listed = Object.entries(games).map(([path, { year, title, subtitle, genre, players }]) => ({ path, year, title, subtitle, genre, players }))
if (JSON.stringify(cabinets) !== JSON.stringify(listed))
  report(join(root, 'index.html'), 1, 'its game cabinets differ from games.js; write the year, title, subtitle, genre and 2P tag there and here alike')
if ((indexHtml.match(/data-path="/g) ?? []).length !== (indexHtml.match(/class="arcade-genre"/g) ?? []).length)
  report(join(root, 'index.html'), 1, 'every game cabinet needs its genre tag')

// docs/*.md and the project's skills state present rules; dated decisions and run logs pile up there, so they may live
// only in docs/references/
const diaryPatterns = [
  [/\b20\d\d-[01]\d-[0-3]\d\b|\b\d{1,2}\. ?(?:\d{1,2}\.|[a-zčćšžđ]+) ?20\d\d\b/i, 'a dated entry'],
  [/\bprošl[aoi]\s+(?:je\s+|su\s+)?(?:svih\s+)?\d+\s+(?:\S+\s+)?(?:test|provera)/i, 'a test run log'],
]
const skillsDir = join(root, '.agents', 'skills')
const ruleFiles = [
  ...readdirSync(join(root, 'docs')).filter(name => name.endsWith('.md')).map(name => join(root, 'docs', name)),
  ...readdirSync(skillsDir).map(name => join(skillsDir, name, 'SKILL.md')).filter(file => existsSync(file)),
]
for (const file of ruleFiles)
  readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
    const prose = line.replace(/\]\([^)]*\)/g, ']')
    for (const [pattern, what] of diaryPatterns)
      if (pattern.test(prose))
        report(file, index + 1, `${what}: write the rule without a date or run result; dated evidence goes in docs/references/`)
  })

// Closed PLAN items are deleted, so links to them, and to moved files, go stale in the notes that cited them
const notProject = new Set(['node_modules', 'libs', 'test-results', 'tmp', '.git'])
const listMarkdown = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const path = join(dir, entry.name)
  if (entry.isDirectory()) return notProject.has(entry.name) ? [] : listMarkdown(path)
  return entry.name.endsWith('.md') ? [path] : []
})
const markdownFiles = listMarkdown(root)
const headingSlug = heading => heading.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
const anchorsOf = new Map()
function anchors(file) {
  if (!anchorsOf.has(file)) {
    const text = readFileSync(file, 'utf8')
    const counts = new Map()
    const headings = [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map(([, heading]) => {
      const slug = headingSlug(heading)
      const count = counts.get(slug) ?? 0
      counts.set(slug, count + 1)
      return count ? `${slug}-${count}` : slug
    })
    anchorsOf.set(file, new Set([...headings, ...[...text.matchAll(/<a id="([^"]+)"/g)].map(([, id]) => id)]))
  }
  return anchorsOf.get(file)
}
for (const file of markdownFiles)
  readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, block => block.replace(/[^\n]/g, '')).split('\n').forEach((line, index) => {
    for (const [, link] of line.replace(/`[^`]*`/g, '').matchAll(/\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g)) {
      if (/^[a-z]+:/i.test(link)) continue
      const [path, anchor] = link.split('#')
      const target = path ? resolve(path.startsWith('/') ? root : dirname(file), decodeURIComponent(path).replace(/^\//, '')) : file
      if (!existsSync(target)) report(file, index + 1, `link to a missing file: ${link}`)
      else if (anchor && target.endsWith('.md') && !anchors(target).has(decodeURIComponent(anchor).toLowerCase()))
        report(file, index + 1, `link to a missing heading: ${link}`)
    }
  })

// the project keeps what the games load and the scripts that make it; sources of a preparation live only in git
// (docs/ART.md#samo-ono-sto-se-ucitava)
for (const source of assets.filter(path => path.startsWith('assets/images/sources/')))
  report(join(root, source), 1, 'a source of a preparation: delete it, and name the commit it is restored from in the README')

// A colour of a model is a look that paints its one file anew (`materials`, docs/KATALOG.md), not a copy of its geometry
const geometryOf = path => {
  const bytes = readFileSync(path), length = bytes.readUInt32LE(12)
  const { meshes = [], accessors, bufferViews } = JSON.parse(bytes.subarray(20, 20 + length))
  const binary = bytes.subarray(28 + length), hash = createHash('sha256')
  const view = index => {
    const { byteOffset = 0, byteLength } = bufferViews[index]
    hash.update(binary.subarray(byteOffset, byteOffset + byteLength))
  }
  for (const { primitives } of meshes)
    for (const { attributes, indices, extensions } of primitives) {
      const draco = extensions?.KHR_draco_mesh_compression
      if (draco) view(draco.bufferView)
      else for (const accessor of [attributes.POSITION, indices]) if (accessors[accessor]?.bufferView !== undefined) view(accessors[accessor].bufferView)
    }
  return meshes.length ? hash.digest('hex') : null
}
const copies = new Map()
const phoneManifest = join(root, 'assets/phone.json')
const phoneModels = new Set()
const assetPaths = new Set(assets)
for (const [sourceUrl, entry] of Object.entries(JSON.parse(readFileSync(phoneManifest, 'utf8')))) {
  const source = sourceUrl.slice(1)
  if (!assetPaths.has(source)) {
    report(phoneManifest, 1, `missing phone asset source: ${sourceUrl}`)
    continue
  }
  for (const { path } of entry.variants) {
    const variant = path.slice(1)
    if (!assetPaths.has(variant) || statSync(join(root, variant)).size >= statSync(join(root, source)).size) {
      report(phoneManifest, 1, `phone asset must exist and be smaller than its source: ${path}`)
      continue
    }
    if (!variant.endsWith('.glb')) continue
    if (source.endsWith('.glb') && /-\d+-phone\.glb$/.test(variant) &&
        geometryOf(join(root, variant)) === geometryOf(join(root, source))) phoneModels.add(variant)
    else report(phoneManifest, 1, `phone GLB must keep its source geometry: ${path}`)
  }
}
for (const model of assets.filter(path => path.startsWith('assets/models/') && path.endsWith('.glb'))) {
  if (phoneModels.has(model)) continue
  const geometry = geometryOf(join(root, model))
  if (geometry) copies.set(geometry, [...copies.get(geometry) ?? [], model.slice('assets/models/'.length)])
}
for (const group of [...copies.values()].filter(group => group.length > 1))
  report(join(root, 'assets/models', group[0]), 1, `same geometry in ${group.sort().join(' ')}: give a colour as a look with materials, not as a copy`)

if (problems.length) {
  console.error(problems.join('\n'))
  console.error(`\n${problems.length} problem(s)`)
  process.exit(1)
}
console.log(`OK: ${sourceFiles.length} files, ${scenes.length} scenes`)
