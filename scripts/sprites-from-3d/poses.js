/**
 * The poses of a 3D soldier of the catalogue, as the catalogue builds him (model, clothes, badges, gear and gun), for
 * Blender to draw as 2D frames: run from the project root with
 * `node --import ./tests/unit/setup/register.js scripts/sprites-from-3d/poses.js <story> <look> <weapon> <frames.json> <out.json>`,
 * where <frames.json> maps each of his actions to how many frames it gets and whether it loops, as
 * `{"idle": [4, true], "attack": [4, false]}`. Every mesh is written once, its shape in each frame.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolveObjectURL } from 'node:buffer'
import { dirname, resolve } from 'node:path'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from '../../tests/unit/helpers/dom.js'

const [storyId, lookId, weaponId, framesFile, out] = process.argv.slice(2)
createPageElements()

const embedded = []
// textures keep where they come from, and models are read from the disk
const fetchWeb = globalThis.fetch
globalThis.fetch = async(url, ...rest) => {
  const address = String(url?.url ?? url)
  if (!address.startsWith('http://localhost/')) return fetchWeb(url, ...rest)
  return new Response(await readFile(decodeURI(address.slice('http://localhost/'.length).split('?')[0])))
}
THREE.TextureLoader.prototype.load = function(name, onLoad) {
  // a model's own picture is named from its folder, which the loader keeps in `path`
  const url = this.path && !/^(blob:|\/|https?:)/.test(name) ? this.path + name : name
  const texture = new THREE.Texture({ width: 64, height: 64 })
  texture.userData.url = decodeURI(String(url).replace(/^\//, '')).replace(/\.jpg$/, '.webp')
  // a picture inside a model file is saved beside the poses
  if (String(url).startsWith('blob:')) embedded.push(saved(url).then(path => {
    texture.userData.url = path
  }))
  queueMicrotask(() => onLoad?.(texture))
  return texture
}
async function saved(url) {
  const blob = resolveObjectURL(url)
  const path = resolve(`${out}-images`, `${embedded.length}.${blob.type.split('/')[1] || 'png'}`)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, Buffer.from(await blob.arrayBuffer()))
  return path
}
FBXLoader.prototype.loadAsync = async function(url) {
  const bytes = await readFile(decodeURI(url.replace(/^\//, '')))
  const loader = new FBXLoader()
  loader.setPath?.(url.slice(0, url.lastIndexOf('/') + 1))
  return loader.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), url.slice(0, url.lastIndexOf('/') + 1))
}

const { default: kinds } = await import('/catalog/stories/index.js')
const story = kinds.flatMap(kind => kind.stories).find(({ id }) => id === storyId)
if (!story) throw new Error(`no story ${storyId}`)
const look = story.looks?.find(({ id }) => id === lookId)
const weapon = story.weapons?.find(({ id }) => id === weaponId)
const added = []
const stage = { add: (...parts) => added.push(...parts), children: added, bareHands: false,
  session: { scope: { add() {} }, clock: { after() {} } } }
const options = Object.fromEntries(story.lookOptions?.map(option => [option.id, option.choices[0].value]) ?? [])
await story.create(stage, 1, look?.value, weapon?.value, options)
await Promise.all(embedded)
const model = added.find(part => part.mesh && part.anim)
const { mesh, anim } = model
const frames = JSON.parse(await readFile(framesFile, 'utf8'))

/** The visible meshes of the figure, and what each draws with. */
const visible = part => {
  for (let p = part; p; p = p.parent) if (!p.visible) return false
  return true
}
const parts = []
mesh.traverse(part => {
  if (part.isMesh && visible(part)) parts.push(part)
})
const materialOf = material => ({
  name: material.name, type: material.type, emissive: material.emissive?.toArray(), specular: material.specular?.toArray(), shininess: material.shininess,
  map: material.map?.userData.url ?? null, color: material.color?.toArray() ?? [1, 1, 1],
  opacity: material.opacity, transparent: material.transparent, alphaTest: material.alphaTest,
  bothSides: material.side === THREE.DoubleSide,
})
const meshes = parts.map(part => {
  const { geometry } = part
  const count = geometry.index ? geometry.index.count : geometry.attributes.position.count
  const index = geometry.index ? Array.from(geometry.index.array) : Array.from({ length: count }, (_, i) => i)
  const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count, materialIndex: 0 }]
  const uv = geometry.attributes.uv ? Array.from(geometry.attributes.uv.array, n => +n.toFixed(5)) : null
  return { name: part.name, index, uv, groups: groups.map(({ start, count, materialIndex }) => ({ start, count, material: materialIndex ?? 0 })),
    materials: [].concat(part.material).map(materialOf), shapes: {} }
})

const point = new THREE.Vector3()
const muzzles = {}
/** Each mesh's points in the world now. */
function shoot(clip, frame) {
  mesh.updateMatrixWorld(true)
  parts.forEach((part, m) => {
    const positions = []
    for (let i = 0; i < part.geometry.attributes.position.count; i++) {
      part.getVertexPosition(i, point).applyMatrix4(part.matrixWorld)
      positions.push(+point.x.toFixed(4), +point.y.toFixed(4), +point.z.toFixed(4))
    }
    ;(meshes[m].shapes[clip] ??= [])[frame] = positions
  })
  const muzzle = anim.muzzle?.getWorldPosition(new THREE.Vector3())
  ;(muzzles[clip] ??= [])[frame] = muzzle ? muzzle.toArray().map(n => +n.toFixed(4)) : null
}

const { mixer, actions } = anim
for (const [name, [count, loops]] of Object.entries(frames)) {
  const action = actions[name]
  if (!action) throw new Error(`no action ${name}: ${Object.keys(actions)}`)
  mixer.stopAllAction()
  action.reset().setEffectiveWeight(1).play()
  const length = action.getClip().duration
  for (let i = 0; i < count; i++) {
    // a looping clip spreads its frames over its cycle; one that ends keeps its last pose as its last frame
    action.time = length * i / (loops ? count : count - 1) - (loops ? 0 : 1e-4 * (i === count - 1))
    anim.update(0)
    shoot(name, i)
  }
}
await writeFile(out, JSON.stringify({ origin: mesh.position.toArray(), muzzles, meshes }))
console.log(parts.map(part => part.name).join(', '), Object.keys(actions).join(' '))
