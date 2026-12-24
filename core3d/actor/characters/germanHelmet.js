import { BufferAttribute, BufferGeometry, SkinnedMesh } from 'three'
import { accessory } from './accessories.js'

const pieces = new WeakMap()
const worn = new WeakMap()
const withoutCan = new WeakMap()

/** The source stops at the helmet rim. Close that opening only when the helmet is absent. */
function bareHead(parts) {
  if (parts.bare) return parts.bare
  const source = parts.body, { position } = source.attributes, edges = new Map()
  const keyOf = index => [position.getX(index), position.getY(index), position.getZ(index)]
    .map(value => Math.round(value * 100000)).join(',')
  for (let i = 0; i < source.index.count; i += 3)
    for (let corner = 0; corner < 3; corner++) {
      const a = source.index.getX(i + corner), b = source.index.getX(i + (corner + 1) % 3)
      const key = [keyOf(a), keyOf(b)].sort().join('|')
      if (!edges.has(key)) edges.set(key, [])
      edges.get(key).push([a, b])
    }
  const rim = [...edges.values()].filter(edges => edges.length === 1 && edges[0].every(index => position.getZ(index) > 1.5))
    .map(([edge]) => edge)
  if (rim.length < 8 || rim.length > 20) throw new Error('Unexpected lowpoly German scalp opening')
  const center = [0, 0, 0]
  rim.forEach(([index]) => {
    center[0] += position.getX(index) / rim.length
    center[1] += position.getY(index) / rim.length
    center[2] = Math.max(center[2], position.getZ(index))
  })
  center[2] += .03
  const influences = new Map()
  for (const [index] of rim)
    for (let slot = 0; slot < 4; slot++) {
      const bone = source.attributes.skinIndex.getComponent(index, slot)
      influences.set(bone, (influences.get(bone) ?? 0) + source.attributes.skinWeight.getComponent(index, slot))
    }
  const head = [...influences].sort((a, b) => b[1] - a[1])[0][0]
  const radiusX = Math.max(...rim.map(([i]) => Math.abs(position.getX(i) - center[0])))
  const radiusY = Math.max(...rim.map(([i]) => Math.abs(position.getY(i) - center[1])))
  const inner = index => {
    const x = (position.getX(index) - center[0]) * .58
    const y = (position.getY(index) - center[1]) * .58
    const z = center[2] - .008 - .015 * ((x / radiusX) ** 2 + (y / radiusY) ** 2)
    const normal = [x / radiusX ** 2, y / radiusY ** 2, (z - center[2] + .09) / .09 ** 2]
    const length = Math.hypot(...normal)
    return { position: [center[0] + x, center[1] + y, z], normal: normal.map(n => n / length) }
  }
  const top = { position: center, normal: [0, 0, 1] }
  const result = source.clone(), extra = rim.flatMap(([a, b]) =>
    [b, a, inner(a), b, inner(a), inner(b), inner(b), inner(a), top])
  const start = position.count
  for (const [name, attribute] of Object.entries(source.attributes)) {
    const values = new attribute.array.constructor((start + extra.length) * attribute.itemSize)
    values.set(attribute.array)
    extra.forEach((index, i) => {
      const edge = typeof index === 'number'
      let value = edge ? Array.from(attribute.array.subarray(index * attribute.itemSize, (index + 1) * attribute.itemSize)) : Array(attribute.itemSize).fill(0)
      if (name === 'uv') value = [135.5 / 512, 1 - 5.5 / 512] // Existing hair, above every face overlay.
      else if (!edge) {
        if (name === 'position') value = index.position
        if (name === 'normal') value = index.normal
        if (name === 'skinIndex') value = [head, 0, 0, 0]
        if (name === 'skinWeight') value = [1, 0, 0, 0]
      }
      values.set(value, (start + i) * attribute.itemSize)
    })
    result.setAttribute(name, new BufferAttribute(values, attribute.itemSize, attribute.normalized))
  }
  result.setIndex([...source.index.array, ...extra.map((_, i) => start + i)])
  const last = result.groups.at(-1)
  if (last) last.count += extra.length
  else result.addGroup(0, result.index.count, 0)
  result.computeBoundingBox()
  result.computeBoundingSphere()
  parts.bare = result
  pieces.set(result, parts)
  return result
}

/** The disconnected helmet of the lowpoly German, in the file's Z-up bind pose. */
function connectedTriangles(geometry) {
  const position = geometry.getAttribute('position')
  const index = geometry.index?.array ?? Uint32Array.from({ length: position.count }, (_, i) => i)
  const parents = Array.from({ length: position.count }, (_, i) => i)
  const root = i => {
    if (parents[i] !== i) parents[i] = root(parents[i])
    return parents[i]
  }
  const places = new Map()
  for (let i = 0; i < position.count; i++) {
    const key = [position.getX(i), position.getY(i), position.getZ(i)].map(value => Math.round(value * 100000)).join(',')
    if (places.has(key)) parents[root(i)] = root(places.get(key))
    else places.set(key, i)
  }
  for (let i = 0; i < index.length; i += 3) {
    const first = root(index[i])
    parents[root(index[i + 1])] = first
    parents[root(index[i + 2])] = first
  }
  const parts = new Map()
  for (let i = 0; i < index.length; i += 3) {
    const key = root(index[i])
    if (!parts.has(key)) parts.set(key, [])
    parts.get(key).push(i)
  }
  return [...parts.values()]
}

function helmetTriangles(geometry) {
  const position = geometry.getAttribute('position')
  const index = geometry.index?.array ?? Uint32Array.from({ length: position.count }, (_, i) => i)
  const candidates = connectedTriangles(geometry).filter(triangles => {
    const heights = triangles.flatMap(start => [0, 1, 2].map(corner => position.getZ(index[start + corner])))
    return Math.min(...heights) > 1.5 && Math.max(...heights) > 1.66
  })
  if (candidates.length !== 1) throw new Error('The lowpoly German must have one disconnected helmet above his brow')
  return new Set(candidates[0])
}

/** A subset with its original UVs, normals, bone indices and weights; unused points do not affect its bounds. */
function subset(source, selected, keepHelmet) {
  const result = new BufferGeometry()
  result.userData = { ...source.userData }
  const remap = new Map(), original = [], indices = []
  const groups = source.groups.length ? source.groups : [{ start: 0,
    count: source.index?.count ?? source.attributes.position.count, materialIndex: 0 }]
  for (const group of groups) {
    const start = indices.length
    for (let i = group.start; i < group.start + group.count; i += 3) {
      if (selected.has(i) !== keepHelmet) continue
      for (let corner = 0; corner < 3; corner++) {
        const old = source.index ? source.index.getX(i + corner) : i + corner
        if (!remap.has(old)) {
          remap.set(old, original.length)
          original.push(old)
        }
        indices.push(remap.get(old))
      }
    }
    if (indices.length > start) result.addGroup(start, indices.length - start, group.materialIndex)
  }
  for (const [name, attribute] of Object.entries(source.attributes)) {
    const values = new attribute.array.constructor(original.length * attribute.itemSize)
    original.forEach((old, i) => values.set(attribute.array.subarray(old * attribute.itemSize, (old + 1) * attribute.itemSize), i * attribute.itemSize))
    result.setAttribute(name, new BufferAttribute(values, attribute.itemSize, attribute.normalized))
  }
  result.setIndex(indices)
  result.computeBoundingBox()
  result.computeBoundingSphere()
  return result
}

function partsOf(geometry) {
  if (!pieces.has(geometry)) {
    const selected = helmetTriangles(geometry)
    const parts = { body: subset(geometry, selected, false), helmet: subset(geometry, selected, true) }
    pieces.set(geometry, parts)
    pieces.set(parts.body, parts)
  }
  return pieces.get(geometry)
}

/** Bare head on the shared German body, without loading a second body or changing the atlas. */
export function takeOffHelmet(mesh) {
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  skin.geometry = bareHead(partsOf(skin.geometry))
  worn.get(skin)?.helmet.removeFromParent()
}

/** The civilian borrows the body, without the disconnected military gas-mask can at his rear left hip. */
export function takeOffGasCan(mesh) {
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  const remove = source => {
    if (source.userData.germanGasCanRemoved) return source
    if (withoutCan.has(source)) return withoutCan.get(source)
    const { position } = source.attributes
    const index = source.index?.array ?? Uint32Array.from({ length: position.count }, (_, i) => i)
    const cans = connectedTriangles(source).filter(triangles => triangles.every(start => [0, 1, 2].every(corner => {
      const i = index[start + corner], x = position.getX(i), y = position.getY(i), z = position.getZ(i)
      return x > -.22 && x < .05 && y > .08 && y < .27 && z > .87 && z < 1.14
    })))
    if (cans.length !== 1 || cans[0].length !== 28) throw new Error('Unexpected lowpoly German gas-mask can')
    const result = subset(source, new Set(cans[0]), false)
    result.userData.germanGasCanRemoved = true
    withoutCan.set(source, result)
    // Preserve the helmet's reusable parts when the civilian is already bareheaded or changes clothes again.
    const originalParts = pieces.get(source)
    if (originalParts) {
      const clean = { body: remove(originalParts.body), helmet: originalParts.helmet }
      if (source === originalParts.bare) clean.bare = result
      pieces.set(result, clean)
      pieces.set(clean.body, clean)
    }
    return result
  }
  skin.geometry = remove(skin.geometry)
}

/** His existing helmet as an accessory. Keeping its skin weights preserves the original motion exactly. */
export function wearOwnHelmet(mesh) {
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  if (!worn.has(skin)) {
    const parts = partsOf(skin.geometry)
    const helmet = new SkinnedMesh(parts.helmet, skin.material)
    helmet.name = 'Nemački šlem'
    helmet.position.copy(skin.position)
    helmet.quaternion.copy(skin.quaternion)
    helmet.scale.copy(skin.scale)
    helmet.matrix.copy(skin.matrix)
    helmet.matrixAutoUpdate = skin.matrixAutoUpdate
    helmet.castShadow = skin.castShadow
    helmet.receiveShadow = skin.receiveShadow
    helmet.frustumCulled = skin.frustumCulled
    helmet.bindMode = skin.bindMode
    helmet.bind(skin.skeleton, skin.bindMatrix)
    helmet.bindMatrixInverse.copy(skin.bindMatrixInverse)
    helmet.addEventListener('removed', () => {
      skin.geometry = bareHead(parts)
    })
    helmet.addEventListener('added', () => {
      skin.geometry = parts.body
    })
    worn.set(skin, { helmet, parent: skin.parent })
  }
  skin.geometry = partsOf(skin.geometry).body
  const { helmet, parent } = worn.get(skin)
  helmet.material = skin.material
  parent.add(helmet)
  return helmet
}

export const germanHelmet = accessory('slem', 'Šlem', [], wearOwnHelmet, 'pokrivalo')
