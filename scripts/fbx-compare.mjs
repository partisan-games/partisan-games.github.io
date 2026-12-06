/**
 * Whether three.js draws each FBX model as it drew its old version: every corner of every mesh in the same place, with
 * the same normal, UV and bone weights, every bone where it was, and the same clips that move.
 *
 * node --import ./tests/unit/setup/register.js scripts/fbx-compare.mjs OLD_ROOT model.fbx...
 * OLD_ROOT holds the old versions at the same paths; a line starting with DIFF names what moved.
 */
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'

// a normal within a thousandth and a UV within a tenth of a texel of a 1024 picture look the same
const NORMAL = .002, UV = 1e-4, WEIGHT = 1e-3, PLACE = 1e-6

const load = async path => {
  const bytes = await readFile(path)
  const model = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  model.updateMatrixWorld(true)
  return model
}

const meshesOf = model => {
  const meshes = []
  model.traverse(part => part.isMesh && meshes.push(part.geometry.index ? part.geometry.toNonIndexed() : part.geometry))
  return meshes
}

/** How far apart corner `i` of two meshes lies by `name`: for the skin, the weight of each bone summed over its slots. */
function apart(name, a, b, i) {
  if (name === 'skinWeight') {
    const bones = new Map()
    for (let slot = 0; slot < 4; slot++) {
      const [x, y] = [a.attributes.skinIndex.array[i * 4 + slot], b.attributes.skinIndex.array[i * 4 + slot]]
      bones.set(x, (bones.get(x) ?? 0) + a.attributes.skinWeight.array[i * 4 + slot])
      bones.set(y, (bones.get(y) ?? 0) - b.attributes.skinWeight.array[i * 4 + slot])
    }
    return Math.max(...[...bones.values()].map(Math.abs))
  }
  const [x, y] = [a, b].map(mesh => new THREE.Vector3().fromBufferAttribute(mesh.attributes[name], i))
  if (name === 'normal') return x.normalize().distanceTo(y.normalize())
  const d = x.sub(y)
  return Math.max(Math.abs(d.x), Math.abs(d.y), Math.abs(d.z))
}

/** Its clips that move, not a bind pose in two keys, which `fbx-lighten.py` drops. */
const motions = model => model.animations.filter(clip => clip.tracks.some(track => track.times.length > 2)).length

const limits = { position: PLACE, normal: NORMAL, uv: UV, skinWeight: WEIGHT }

async function compare(old, now) {
  const [a, b] = [await load(old), await load(now)]
  const [meshesA, meshesB] = [meshesOf(a), meshesOf(b)]
  const size = new THREE.Box3().setFromObject(a).getSize(new THREE.Vector3()).length()
  if (meshesA.length !== meshesB.length) return `meshes ${meshesA.length} -> ${meshesB.length}`
  if (motions(a) !== motions(b)) return `clips ${motions(a)} -> ${motions(b)}`
  for (const [m, x] of meshesA.entries()) {
    const y = meshesB[m]
    if (JSON.stringify(x.groups) !== JSON.stringify(y.groups)) return `materials of mesh ${m}`
    for (const [name, limit] of Object.entries(limits)) {
      if (!x.attributes[name] && !y.attributes[name]) continue
      if (x.attributes[name]?.count !== y.attributes[name]?.count) return `${name} of mesh ${m}`
      for (let i = 0; i < x.attributes[name].count; i++)
        if (apart(name, x, y, i) > limit * (name === 'position' ? size : 1)) return `${name} of mesh ${m}, corner ${i}`
    }
  }
  let moved = ''
  a.traverse(part => {
    const other = (part.isBone || part.isMesh) && b.getObjectByName(part.name)
    if (other && part.matrixWorld.elements.some((value, i) => Math.abs(value - other.matrixWorld.elements[i]) > PLACE * size))
      moved ||= `${part.name} moved`
  })
  return moved
}

const [root, ...files] = process.argv.slice(2)
for (const file of files) {
  const difference = await compare(`${root}/${file}`, file).catch(error => error.message)
  console.log(difference ? `DIFF ${file}: ${difference}` : `same ${file}`)
}
