import { open, readFile, writeFile } from 'node:fs/promises'
import { basename, extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { LoadingManager, PropertyBinding, Texture } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from '../tests/unit/helpers/dom.js'
import { ownStates } from '../catalog/attackControls.js'
import vehicles from '/data/ww2Vehicles.json' with { type: 'json' }
import aircraft from '/data/ww2Aircraft.json' with { type: 'json' }
import tanks from '/data/theatre/tanks.json' with { type: 'json' }
import armoredVehicles from '/data/theatre/armoredVehicles.json' with { type: 'json' }
import theatreAircraft from '/data/theatre/aircraft.json' with { type: 'json' }

const models = new URL('../assets/models/', import.meta.url)
const transportCategories = new Map([
  ['tank', 'Tenkovi'], ['vehicle', 'Kopnena vozila'], ['aircraft', 'Avioni'],
])
const lowpolyLimit = 3000
const gameTriangleLimit = 50000
const tracked = /Tank$/
const casemate = /^(stug-|jagdpanzer-|su-|isu-|semovente-|zrinyi-)/
const halfTracks = /^(sdkfz-25[0-3](?:-|$)|sdkfz-7-2$|opel-maultier$|steyr-rso$)/
const tankettes = new Set(['tk3', 'l3'])
const unpoweredAircraft = new Set(['dfs-230'])

async function readGlb(file) {
  const glb = await open(file)
  try {
    const header = Buffer.alloc(20)
    const { bytesRead } = await glb.read(header, 0, header.length, 0)
    if (bytesRead !== header.length || header.toString('ascii', 0, 4) !== 'glTF'
      || header.readUInt32LE(4) !== 2 || header.readUInt32LE(16) !== 0x4e4f534a) throw new Error('Invalid GLB header')
    const jsonLength = header.readUInt32LE(12)
    if (jsonLength > Math.min(header.readUInt32LE(8), (await glb.stat()).size) - header.length)
      throw new Error('Invalid GLB JSON length')
    const layout = Buffer.alloc(jsonLength)
    const chunk = await glb.read(layout, 0, layout.length, header.length)
    if (chunk.bytesRead !== layout.length) throw new Error('Truncated GLB JSON')
    return JSON.parse(layout.toString('utf8'))
  } finally {
    await glb.close()
  }
}

function renderedNodes(layout) {
  const nodes = layout.nodes ?? []
  const rendered = new Set()
  function visit(index) {
    if (rendered.has(index)) return
    rendered.add(index)
    for (const child of nodes[index].children ?? []) visit(child)
  }
  for (const index of layout.scenes?.[layout.scene ?? 0]?.nodes ?? []) visit(index)
  return [...rendered].map(index => nodes[index])
}

function triangleCount(layout, nodes) {
  return nodes.reduce((total, node) => total + (layout.meshes?.[node.mesh]?.primitives ?? []).reduce((count, primitive) => {
    const vertices = layout.accessors[primitive.indices ?? primitive.attributes.POSITION].count
    if ((primitive.mode ?? 4) === 4) return count + Math.floor(vertices / 3)
    if (primitive.mode === 5 || primitive.mode === 6) return count + Math.max(0, vertices - 2)
    return count
  }, 0), 0)
}

function sceneTriangleCount(scene) {
  let triangles = 0
  scene.traverseVisible(part => {
    if (!part.isMesh) return
    const { index, attributes } = part.geometry
    triangles += Math.floor((index ?? attributes.position).count / 3)
  })
  return triangles
}

async function fbxTriangleCount(file) {
  const manager = new LoadingManager()
  // Triangle counts need no texture downloads, including for FBX files with relative images.
  manager.addHandler(/./, { setPath() {}, load: () => new Texture() })
  const bytes = await readFile(file)
  const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  return sceneTriangleCount(new FBXLoader(manager).parse(data, ''))
}

function vehicleRole({ id, kind }) {
  if (tracked.test(kind)) {
    if (casemate.test(id)) return 'casemate'
    return tankettes.has(id) ? 'tankette' : 'tank'
  }
  if (halfTracks.test(id)) return 'half-track'
  if (kind === 'motorcycle') return 'motorcycle'
  return 'wheeled'
}

const movement = {
  tank: ['tracks', 'turret', 'gun'], casemate: ['tracks', 'gun'], tankette: ['tracks', 'gun'],
  'half-track': ['tracks', 'wheels', 'steering'], wheeled: ['wheels', 'steering'], motorcycle: ['wheels', 'steering'],
  // every aircraft needs its turning propeller; the plane a player flies and sees needs its control surfaces too (owner)
  aircraft: ['propeller'], glider: [], 'player-aircraft': ['propeller', 'ailerons', 'elevator', 'rudder'],
}
// the catalogue's weaker check, for an enemy (owner): only what it aims and fights with, no turning tracks, wheels or
// control surfaces
const enemyMovement = {
  tank: ['turret', 'gun'], casemate: ['gun'], tankette: ['gun'],
  aircraft: ['propeller'], 'player-aircraft': ['propeller'],
}

function capabilities(layout, nodes, entry) {
  // by the names the game finds them under: three.js drops dots and other reserved marks from a node's name
  const named = new Map(nodes.map(node => [PropertyBinding.sanitizeNodeName(node.name ?? ''), node]))
  const isRanged = (node, key) => node?.extras?.[key]?.length === 2
    && node.extras[key].every(Number.isFinite) && node.extras[key][1] > node.extras[key][0]
  const isBelt = name => {
    const node = named.get(name)
    return node?.extras?.linkPitch > 0 && node.extras.moves
      && layout.meshes?.[node.mesh]?.primitives.some(primitive =>
        layout.materials?.[primitive.material]?.pbrMetallicRoughness?.baseColorTexture)
  }
  const wheels = nodes.filter(node => node.name?.startsWith('wheel-') && node.extras?.moves && node.extras.radius > 0
    && node.extras.axle?.length === 3 && node.extras.axle.every(Number.isFinite))
  const steered = nodes.filter(node => node.name?.startsWith('steer-'))
    .flatMap(node => (node.children ?? []).map(index => layout.nodes[index]).filter(child => wheels.includes(child)))
  const bothSides = parts => ['-left', '-right'].every(side => parts.some(node => node.name.endsWith(side)))
  const steering = entry.role === 'motorcycle' ? steered.length > 0 : bothSides(steered)
  const minimumWheels = entry.role === 'half-track' || entry.role === 'motorcycle' ? 2 : 4
  const enoughWheels = wheels.length >= minimumWheels && (entry.role === 'motorcycle' || bothSides(wheels))
  const turret = named.get('turret'), gun = named.get('gun')
  const gunMoves = Boolean(gun?.extras?.moves) && isRanged(gun, 'elevation')
    && turret?.children?.some(index => layout.nodes[index] === gun)
  return {
    tracks: Boolean(entry.tracksInCode) || ['track-left', 'track-right'].every(isBelt), turret: Boolean(turret?.extras?.moves), gun: Boolean(gunMoves),
    wheels: enoughWheels, steering,
    propeller: Boolean(entry.drawnPropeller) || Boolean(entry.propellerNames?.length && entry.propellerNames.every(name => named.has(name)))
      || Boolean(entry.discPropellers?.engines.flat().every(name => named.has(name))),
    ailerons: ['aileron-left', 'aileron-right'].every(name => isRanged(named.get(name), 'travel')),
    elevator: isRanged(named.get('elevator'), 'travel'),
    rudder: nodes.some(node => node.name?.startsWith('rudder') && isRanged(node, 'travel')),
  }
}

function resultFor(entry, triangles, parts = {}) {
  const lowpoly = triangles === null ? null : triangles > 0 && triangles <= lowpolyLimit
  const common = (entry.requiredStates ?? []).filter(state => !entry.states.includes(state)).map(state => `state:${state}`)
  if (triangles !== null && (triangles === 0 || triangles > gameTriangleLimit)) common.push('triangle-budget')
  const lacking = needed => [...needed.filter(part => !parts[part]), ...common]
  const missing = lacking(movement[entry.role] ?? [])
  const measured = entry.role && triangles !== null
  const gameReady = measured ? missing.length === 0 : null
  const enemyReady = measured ? lacking(enemyMovement[entry.role] ?? []).length === 0 : null
  const labels = [lowpoly && 'lowpoly', gameReady && 'game-ready'].filter(Boolean)
  const { id, name, file, role, states } = entry
  return { id, name, file, role: role ?? null, triangles, lowpoly, gameReady, enemyReady, labels, states: states ?? [],
    missing }
}

async function registeredEntries() {
  if (!document.getElementById('canvas-2d')) createPageElements()
  const [character, interceptor, pool, { outOfWar }, { vehicles: handMade }] = await Promise.all([
    import('/core/gameplay/bodies/characters/Character.js'),
    import('/core/gameplay/bodies/aircraft/Interceptor.js'),
    import('/core3d/actor/derived/ww2Vehicles.js'),
    import('/catalog/outOfWar.js'),
    import('/catalog/stories/characters3d.js'),
  ])
  // the planes a player flies in 3D, seen from behind, by their files
  const [{ planes }, { aircraft: aircraftStories }] = await Promise.all([
    import('/scenes/ratweek/startScreen.js'), import('/catalog/stories/objects3d.js'),
  ])
  const flownPlanes = await Promise.all(planes.map(async plane =>
    ({ ...plane, ...await import(`/core3d/aircraft/derived/${plane.id}.js`) })))
  const flown = new Set(flownPlanes.map(({ description }) => description.model.file))
  const Character = character.default
  const { descriptionOf } = pool
  const aircraftStates = new interceptor.default({ target: { x: 1, y: 0, z: 0 }, guns: [], bombs: 0 }).states
  const entries = []
  for (const [id, record] of Object.entries(vehicles)) {
    if (outOfWar(id, record.name)) continue
    const role = vehicleRole({ id, kind: record.kind })
    const { states } = new Character({ actions: {}, ...descriptionOf(id).body, wreckState: true })
    const requiredStates = ['idle', 'move', 'dead', 'wreck']
    if (tracked.test(record.kind) || record.shell) requiredStates.push('attack')
    for (const file of new Set([record.file, ...(record.looks ?? []).map(look => look.file).filter(Boolean)]))
      entries.push({ id, name: record.name, file, role, states, requiredStates })
  }
  // tanks the catalog makes from a module of their own, outside the pool, whose tracks their code moves
  for (const story of handMade) {
    const { model, body, partMotion } = story.block.description
    const { states } = new Character({ actions: {}, ...body, wreckState: true })
    entries.push({ id: story.id.replace(/-3d$/, ''), name: story.name, file: model.file, role: 'tank', states,
      requiredStates: ['idle', 'move', 'attack', 'dead', 'wreck'], tracksInCode: Boolean(partMotion) })
  }
  for (const [id, record] of Object.entries(aircraft)) {
    if (outOfWar(id, record.name)) continue
    const role = unpoweredAircraft.has(id) ? 'glider' : flown.has(record.file) ? 'player-aircraft' : 'aircraft'
    const requiredStates = ['idle', 'move', 'land', 'dead', 'wreck']
    if (record.guns?.length || record.bombs) requiredStates.push('attack')
    entries.push({ id, ...record, role, states: aircraftStates, requiredStates })
  }
  // a flown plane outside the pool, under the catalogue's story of its full name
  const pooled = new Set(Object.values(aircraft).map(record => record.file))
  for (const { name, description } of flownPlanes.filter(({ description }) => !pooled.has(description.model.file))) {
    const story = aircraftStories.find(candidate => candidate.name.endsWith(name))
    entries.push({ id: story?.id.replace(/-3d$/, '') ?? name, name: story?.name ?? name, file: description.model.file,
      role: 'player-aircraft', states: aircraftStates, requiredStates: ['idle', 'move', 'land', 'dead', 'wreck', 'attack'],
      propellerNames: description.propellerNames, discPropellers: description.discPropellers })
  }
  return entries
}

/** Measure registered assets on every call. A null flag means the available data cannot establish it. */
export async function listModels() {
  const entries = await registeredEntries()
  const results = []
  for (const entry of entries) {
    if (!transportCategories.has(entry.file.split('/')[0]) || entry.file.startsWith('vehicle/train/')) continue
    try {
      const file = new URL(entry.file, models)
      const extension = extname(entry.file).toLowerCase()
      if (extension === '.glb' || extension === '.gltf') {
        const layout = extension === '.glb' ? await readGlb(file) : JSON.parse(await readFile(file, 'utf8'))
        const nodes = renderedNodes(layout)
        results.push(resultFor(entry, triangleCount(layout, nodes), capabilities(layout, nodes, entry)))
      } else if (extension === '.fbx')
        results.push(resultFor(entry, await fbxTriangleCount(file)))
      else results.push({ ...resultFor(entry, null), measurement: 'unsupported-format' })
    } catch (error) {
      results.push({ ...resultFor(entry, null), measurement: error.code ?? error.message })
    }
  }

  return results.sort((a, b) => a.file.localeCompare(b.file) || a.id.localeCompare(b.id))
}

function encyclopediaNames(slug) {
  const byModel = new Map(), byType = new Map()
  for (const record of [...tanks.records, ...armoredVehicles.records, ...theatreAircraft.records]) {
    for (const address of [...record.models ?? [], ...record.variantModels ?? []]) {
      const id = address.split('/').at(-1)
      byModel.set(id, record.modelLabels?.[id] ?? record.name)
    }
    for (const id of record.statistics ?? []) byType.set(id, record.name)
    byType.set(slug(record.name), record.name)
  }
  return model => {
    const folders = model.file.split('/').slice(1, -1).filter(folder => folder !== 'art-source').reverse()
    const stem = basename(model.file, extname(model.file))
    const keys = [slug(model.name), model.id, ...folders.map(slug), slug(stem)]
    const name = keys.map(key => byModel.get(key)).find(Boolean) ?? keys.map(key => byType.get(key)).find(Boolean)
    if (name) return name
    if (model.id !== model.file) return model.name
    return (/^(model|textured)$/.test(stem) ? folders[0] ?? stem : stem).replaceAll('-', ' ')
  }
}

function catalogLinks(kinds, addressOf, slug) {
  const byId = new Map(kinds.flatMap(kind => kind.stories.map(story => [story.id, { kind, story }])))
  return model => {
    const entry = byId.get(`${model.id}-3d`)
    if (!entry) return null
    const { kind, story } = entry
    const address = addressOf(kind, story)
    const look = story.looks?.find(option => option.value?.file === model.file)
    return `http://localhost:8080/pages/catalog.html#${address}${look ? `/${slug(look.name)}` : ''}`
  }
}

function markdownReport(list, slug, catalogLink) {
  const cell = value => String(value ?? '—').replace(/[\r\n]+/g, ' ').replace(/\\/g, '\\\\').replace(/\|/g, '\\|')
  const modelName = encyclopediaNames(slug)
  const flag = value => value === null ? '—' : value ? '✅' : '❌'
  const lowpoly = list.filter(model => model.lowpoly).length
  const ready = list.filter(model => model.gameReady).length
  const report = [
    '# Spremnost 3D modela',
    '',
    `${list.length} modela · ${lowpoly} low poly · ${ready} game-ready`,
    '',
    'Crtica označava podatak koji nije utvrđen ili se ne primenjuje.',
  ]
  for (const [category, heading] of transportCategories) {
    const models = list.filter(model => model.file.startsWith(`${category}/`))
      .sort((a, b) => a.triangles - b.triangles || a.file.localeCompare(b.file))
    if (!models.length) continue
    report.push('', `## ${heading}`, '',
      '| Model | Fajl | Trouglovi | Game-ready | Stanja | Nedostaje / merenje |',
      '| --- | --- | ---: | --- | --- | --- |')
    for (const model of models) {
      const name = cell(modelName(model)).replace(/[\[\]]/g, '\\$&')
      const row = [model.file, model.triangles, flag(model.gameReady),
        model.states.filter(state => !ownStates.includes(state)).join(', ') || '—', model.measurement ?? (model.missing.join(', ') || '—')]
      const link = catalogLink(model)
      report.push(`| ${link ? `[${name}](<${link}>)` : name} | ${row.map(cell).join(' | ')} |`)
    }
  }
  return report.join('\n')
}

/** What the catalogue filters its stories by: the lowpoly limit and every measured file of a model, by the model's id. */
export function catalogData(list) {
  const models = {}
  for (const { id, file, triangles, enemyReady } of list.filter(model => model.triangles !== null))
    (models[id] ??= []).push({ file, triangles, enemyReady })
  return { lowpolyLimit, models }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2)
  const selected = ['lowpoly', 'game-ready'].filter(label => args.includes('--' + label))
  const list = await listModels()
  const matches = list.filter(model => model.labels.length > 0 && selected.every(label => model.labels.includes(label)))
  if (args.includes('--json')) console.log(JSON.stringify(matches, null, 2))
  else {
    const [{ default: kinds }, { addressOf, slug }] = await Promise.all([
      import('/catalog/stories/index.js'), import('/catalog/catalog.js'),
    ])
    const report = markdownReport(matches, slug, catalogLinks(kinds, addressOf, slug))
    if (!args.includes('--write')) console.log(report)
    else await Promise.all([
      writeFile(new URL('../docs/SPREMNOST-MODELA.md', import.meta.url), report + '\n'),
      writeFile(new URL('../data/modelReadiness.json', import.meta.url), JSON.stringify(catalogData(list), null, 2) + '\n'),
    ])
  }
}
