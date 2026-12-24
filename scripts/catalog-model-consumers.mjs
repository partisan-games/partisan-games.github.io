import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { createPageElements } from '../tests/unit/helpers/dom.js'

createPageElements()
const { addressOf, armyGroupOf, dimensionOf, withSubgroups } = await import('../catalog/catalog.js')

/** Exact registered model and livery consumers, without treating neighbouring files as dependencies. */
export function catalogModelConsumers(index, readiness, pools = [], pixelArt = {}) {
  const models = new Map(), images = new Map()
  const add = (to, file, refs, cap) => {
    if (!file || !refs.length) return
    const key = '/assets/' + file.replace(/^\/?assets\//, '')
    const entry = to.get(key) ?? { refs: [], cap: null }
    entry.refs = [...new Set([...entry.refs, ...refs])].sort()
    if (cap) entry.cap = Math.max(entry.cap ?? 0, cap)
    to.set(key, entry)
  }
  for (const kind of withSubgroups(index)) for (const story of kind.stories) {
    if (dimensionOf(story) !== '3d') continue
    const id = story.id.replace(/-3d$/, '')
    const modelFile = story.modelFile ?? (story.model?.file ? (story.model.prefix ?? '') + story.model.file : undefined)
    const modelSize = story.modelSize ?? story.model?.size
    const files = [...(readiness.models?.[id] ?? []).map(model => model.file), ...modelFile ? [modelFile] : []]
    const cap = modelSize > 1.5 ? (['Vojnici', 'Vozila', 'Avioni', 'Brodovi'].includes(armyGroupOf(kind, story)[0]) ? 512 : 256) : undefined
    for (const file of files) add(models, 'models/' + file, [addressOf(kind, story)], file === modelFile ? cap : undefined)
  }
  for (const record of pools.flatMap(pool => Object.values(pool))) {
    const entry = models.get('/assets/models/' + record.file)
    if (!entry) continue
    // Height alone proves this lower bound; smaller heights need the other dimensions or the survey.
    if (record.size > 1.5) entry.cap = 512
    for (const livery of record.liveries ?? []) for (const material of Object.values(livery.materials ?? {}))
      if (typeof material?.map === 'string') add(images, 'models/' + material.map, entry.refs, entry.cap)
  }
  for (const [file, materials] of Object.entries(pixelArt.original ?? {})) {
    if (!materials || typeof materials !== 'object' || Array.isArray(materials)) continue
    const entry = models.get('/assets/' + file)
    if (!entry) continue
    for (const picture of Object.values(materials)) if (typeof picture === 'string') add(images, picture, entry.refs, entry.cap)
  }
  const object = map => Object.fromEntries([...map].sort(([a], [b]) => a.localeCompare(b)))
  return { models: object(models), images: object(images) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const json = async file => JSON.parse(await readFile(new URL('../' + file, import.meta.url), 'utf8'))
  const [index, readiness, vehicles, aircraft, pixelArt] = await Promise.all([
    import('../catalog/stories/index.js').then(module => module.default), json('data/modelReadiness.json'), json('data/ww2Vehicles.json'),
    json('data/ww2Aircraft.json'), json('data/pixelArt.json'),
  ])
  console.log(JSON.stringify(catalogModelConsumers(index, readiness, [vehicles, aircraft], pixelArt)))
}
