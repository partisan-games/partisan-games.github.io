import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** The triangles one group of a geometry draws, with only the vertices they use, their data copied as stored. */
function groupGeometry(geometry, { start, count }) {
  const used = new Map(), index = []
  for (let i = start; i < start + count; i++) {
    const vertex = geometry.index ? geometry.index.getX(i) : i
    if (!used.has(vertex)) used.set(vertex, used.size)
    index.push(used.get(vertex))
  }
  const piece = new THREE.BufferGeometry()
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    const { itemSize, normalized } = attribute
    const source = attribute.isInterleavedBufferAttribute ? attribute.data.array : attribute.array
    const stride = attribute.isInterleavedBufferAttribute ? attribute.data.stride : itemSize
    const offset = attribute.isInterleavedBufferAttribute ? attribute.offset : 0
    const array = new source.constructor(used.size * itemSize)
    for (const [vertex, at] of used)
      for (let k = 0; k < itemSize; k++) array[at * itemSize + k] = source[vertex * stride + offset + k]
    piece.setAttribute(name, new THREE.BufferAttribute(array, itemSize, normalized))
  }
  piece.setIndex(index)
  return piece
}

/**
 * A part of several materials as one part per material, in a group where it stood, which also holds what hung on it, as
 * a turret on its hull: as many draws as before, each piece able to join the parts of its material.
 */
function splitByMaterial(part) {
  const { geometry, material } = part
  const holder = new THREE.Group()
  holder.name = part.name
  holder.position.copy(part.position)
  holder.quaternion.copy(part.quaternion)
  holder.scale.copy(part.scale)
  const materials = new Map()
  for (const group of geometry.groups) {
    if (!materials.has(group.materialIndex)) materials.set(group.materialIndex, [])
    materials.get(group.materialIndex).push(group)
  }
  for (const [materialIndex, groups] of materials) {
    const pieces = groups.map(group => groupGeometry(geometry, group))
    const piece = new THREE.Mesh(pieces.length > 1 ? mergeGeometries(pieces) : pieces[0], material[materialIndex])
    piece.name = part.name
    piece.castShadow = part.castShadow
    piece.receiveShadow = part.receiveShadow
    holder.add(piece)
  }
  if (part.children.length) holder.add(...part.children)
  part.parent.add(holder)
  part.removeFromParent()
}

const splittable = part => Array.isArray(part.material) && part.geometry.groups.length &&
  !Object.keys(part.geometry.morphAttributes).length &&
  part.geometry.drawRange.start === 0 && part.geometry.drawRange.count === Infinity

/**
 * Makes the parts of a model that never move apart, as a tree's leaf cards, one mesh per material: each part is a
 * draw of its own, as the linden's 58 cards of one leaf. A part of several materials, as a road wheel with its rubber,
 * is first cut into one part per material. A part its model marks as moving (`moves` in its extras, as a turret or a
 * track), and all it holds, stays as it is, for a game to turn or scroll; so do skinned parts. Only a model whose
 * other parts no game moves, hides or swaps may be merged.
 */
export default function mergeParts(model) {
  const moving = new Set()
  model.traverse(part => {
    if (part.userData.moves || moving.has(part.parent)) moving.add(part)
  })
  const still = part => part.isMesh && !part.isSkinnedMesh && !moving.has(part)
  const several = []
  model.traverse(part => still(part) && splittable(part) && several.push(part))
  several.forEach(splitByMaterial)

  model.updateMatrixWorld(true)
  const toModel = model.matrixWorld.clone().invert()
  const byMaterial = new Map()
  model.traverse(part => {
    if (!still(part) || Array.isArray(part.material)) return
    if (!byMaterial.has(part.material)) byMaterial.set(part.material, [])
    byMaterial.get(part.material).push(part)
  })
  for (const [material, parts] of byMaterial) {
    if (parts.length < 2) continue
    // a part listing its triangles' corners joins parts with an index once it lists them by an index of its own
    const indexed = parts.some(part => part.geometry.index)
    const merged = mergeGeometries(parts.map(part => {
      const geometry = part.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(toModel, part.matrixWorld))
      if (indexed && !geometry.index) geometry.setIndex([...Array(geometry.attributes.position.count).keys()])
      return geometry
    }))
    // parts whose vertices carry different data cannot be one geometry
    if (!merged) continue
    const mesh = new THREE.Mesh(merged, material)
    mesh.name = parts[0].name
    mesh.castShadow = parts.some(part => part.castShadow)
    mesh.receiveShadow = parts.some(part => part.receiveShadow)
    for (const part of parts) part.removeFromParent()
    model.add(mesh)
  }
  return model
}
