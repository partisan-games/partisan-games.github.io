import { BufferGeometry, SkinnedMesh } from 'three'
import { accessory } from './accessories.js'
import { dressWornPiece } from './pixelDress.js'

/**
 * A piece of a figure's own mesh drawn by its own material, as a pack on a hiker's back, taken off the body and worn
 * again as an accessory, keeping its skin weights, so it moves exactly as it did on the body.
 */

const parts = new WeakMap()
const skinPieces = new WeakMap()
const worn = new WeakMap()

/** `source` drawing only its groups that `keep` takes, sharing its attributes. */
function withGroups(source, keep) {
  const result = new BufferGeometry()
  for (const [name, attribute] of Object.entries(source.attributes)) result.setAttribute(name, attribute)
  result.morphAttributes = source.morphAttributes
  result.userData = { ...source.userData }
  const indices = []
  for (const group of source.groups) {
    if (!keep(group)) continue
    const start = indices.length
    for (let i = group.start; i < group.start + group.count; i++) indices.push(source.index ? source.index.getX(i) : i)
    result.addGroup(start, indices.length - start, group.materialIndex)
  }
  result.setIndex(indices)
  result.computeBoundingBox()
  result.computeBoundingSphere()
  return result
}

/**
 * The body and the piece of the figure's skin, the piece drawn by the material whose name `material` matches. Once the
 * piece is off, later dresses may swap the body for a copy or for one with fewer parts, so the piece is kept with the
 * skin, and in the body's `userData`, which a copy of it shares.
 */
function partsOf(skin, material) {
  const { geometry } = skin, key = material.source
  if (!parts.has(geometry)) {
    const taken = skinPieces.get(skin)?.[key] ?? geometry.userData.materialPieces?.[key]
    if (taken) parts.set(geometry, { body: geometry, piece: taken.piece })
    else {
      const materials = [skin.material].flat()
      const isPiece = group => material.test(materials[group.materialIndex]?.name ?? '')
      if (!geometry.groups.some(isPiece)) throw new Error(`No part of the mesh is drawn by ${material}`)
      const split = { body: withGroups(geometry, group => !isPiece(group)), piece: withGroups(geometry, isPiece) }
      split.body.userData.materialPieces = { ...geometry.userData.materialPieces, [key]: split }
      parts.set(geometry, split)
      parts.set(split.body, split)
    }
  }
  const split = parts.get(geometry)
  skinPieces.set(skin, { ...skinPieces.get(skin), [key]: split })
  return split
}

const skinOf = mesh => mesh.getObjectByProperty('isSkinnedMesh', true)

/** The figure `mesh` without the piece of its own mesh drawn by `material`. */
export function takeOffPiece(mesh, material) {
  const skin = skinOf(mesh)
  skin.geometry = partsOf(skin, material).body
  worn.get(skin)?.removeFromParent()
}

/** The piece of the figure `mesh`'s own mesh drawn by `material`, put back on it as a mesh of its own, named `name`. */
export function wearPiece(mesh, material, name) {
  const skin = skinOf(mesh)
  const split = partsOf(skin, material)
  skin.geometry = split.body
  if (!worn.has(skin)) {
    const piece = new SkinnedMesh(split.piece, skin.material)
    piece.name = name
    for (const key of ['position', 'quaternion', 'scale', 'matrix']) piece[key].copy(skin[key])
    for (const key of ['matrixAutoUpdate', 'castShadow', 'receiveShadow', 'frustumCulled', 'bindMode']) piece[key] = skin[key]
    piece.bind(skin.skeleton, skin.bindMatrix)
    piece.bindMatrixInverse.copy(skin.bindMatrixInverse)
    worn.set(skin, piece)
  }
  const piece = worn.get(skin)
  piece.material = skin.material
  dressWornPiece(skin, piece)
  skin.parent.add(piece)
  return piece
}

/**
 * The accessory `id`, shown as `name`: the piece of a figure's own mesh drawn by `material`, which the figure's dress
 * takes off with `takeOffPiece` first.
 */
export const ownPiece = (id, name, material, group) =>
  accessory(id, name, [], mesh => wearPiece(mesh, material, name), group)
