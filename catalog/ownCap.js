import { BufferAttribute, BufferGeometry, Matrix3, Matrix4, Mesh, Vector3 } from 'three'
import { accessory } from '/core3d/actor/characters/accessories.js'
import { wornCapName } from '/core3d/actor/derived/ww2/PartisanCap.js'
import { workerCapSlot } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { commanderCap, marshalCap } from '/core3d/actor/derived/ww2/Tito.js'

const head = 'mixamorigHead'

/**
 * `skin` without the triangles `isCap` picks, given the skin, the name of a triangle's material and its corners: on a
 * geometry of its own that shares the points; the picked corners by their material, none if it picked none.
 */
function takeCapOff(skin, isCap) {
  const { geometry } = skin
  const { index } = geometry
  const materials = [].concat(skin.material)
  const groups = geometry.groups.length ? geometry.groups
    : [{ start: 0, count: (index ?? geometry.attributes.position).count, materialIndex: 0 }]
  const kept = [], keptGroups = [], cap = new Map()
  for (const { start, count, materialIndex } of groups) {
    const material = materials[materialIndex]
    const from = kept.length
    for (let i = start; i < start + count; i += 3) {
      const corners = [i, i + 1, i + 2].map(n => index ? index.getX(n) : n)
      if (isCap(skin, material.name, corners)) cap.set(material, [...cap.get(material) ?? [], ...corners])
      else kept.push(...corners)
    }
    if (kept.length > from) keptGroups.push([from, kept.length - from, materialIndex])
  }
  if (!cap.size) return cap
  const bare = new BufferGeometry()
  for (const [name, attribute] of Object.entries(geometry.attributes)) bare.setAttribute(name, attribute)
  bare.setIndex(kept)
  for (const group of keptGroups) bare.addGroup(...group)
  // the same points, so the same bounds
  bare.boundingBox = geometry.boundingBox?.clone() ?? null
  bare.boundingSphere = geometry.boundingSphere?.clone() ?? null
  skin.geometry = bare
  return cap
}

/**
 * The corners `pieces` of skins, each `[skin, corners by material]`, as one geometry where the head bone `bone` holds
 * them, with a draw for each material, and those materials.
 */
function capGeometry(pieces, bone) {
  const names = ['position', 'normal', 'uv'].filter(name => pieces.every(([skin]) => skin.geometry.getAttribute(name)))
  const values = Object.fromEntries(names.map(name => [name, []]))
  const geometry = new BufferGeometry(), materials = []
  const point = new Vector3(), toBone = new Matrix4().copy(bone.matrixWorld).invert()
  for (const [skin, byMaterial] of pieces) {
    // where the skin's head bone puts its points, in that bone's own frame: the same in any pose
    const own = skin.skeleton.bones.findIndex(({ name }) => name === head)
    const placed = new Matrix4().multiplyMatrices(toBone, skin.matrixWorld).multiply(skin.bindMatrixInverse)
      .multiply(skin.skeleton.bones[own].matrixWorld).multiply(skin.skeleton.boneInverses[own]).multiply(skin.bindMatrix)
    const turned = new Matrix3().getNormalMatrix(placed)
    for (const [material, corners] of byMaterial) {
      geometry.addGroup(values.position.length / 3, corners.length, materials.length)
      materials.push(material)
      for (const corner of corners) for (const name of names) {
        const attribute = skin.geometry.getAttribute(name)
        if (name === 'uv') values.uv.push(attribute.getX(corner), attribute.getY(corner))
        else {
          point.fromBufferAttribute(attribute, corner)
          if (name === 'position') point.applyMatrix4(placed)
          else point.applyMatrix3(turned).normalize()
          values[name].push(point.x, point.y, point.z)
        }
      }
    }
  }
  for (const name of names) geometry.setAttribute(name, new BufferAttribute(new Float32Array(values[name]), name === 'uv' ? 2 : 3))
  geometry.computeBoundingBox()
  return { geometry, materials }
}

/**
 * The figure `mesh`'s own modelled cap, the triangles of its skins that `isCap` picks, taken out of the figure and worn
 * as one piece on its head bone, so that it is taken off, put back and moved as the partisan cap is (`tuneWornCap`):
 * only for a cap with the head modelled under it (owner); the same piece put back while the figure is as it was left,
 * none if the figure has no such cap.
 */
function wearOwnCap(mesh, isCap) {
  const kept = mesh.userData.ownCap
  if (kept?.bared.every(([skin, geometry]) => skin.geometry === geometry)) {
    kept.bone.add(kept.cap)
    return kept.cap
  }
  kept?.cap.removeFromParent()
  kept?.cap.geometry.dispose()
  delete mesh.userData.ownCap
  mesh.updateMatrixWorld(true)
  const skins = []
  mesh.traverse(part => {
    if (part.isSkinnedMesh) skins.push(part)
  })
  const pieces = skins.map(skin => [skin, takeCapOff(skin, isCap)]).filter(([, cap]) => cap.size)
  if (!pieces.length) return []
  const [[skin]] = pieces
  const bone = skin.skeleton.bones.find(({ name }) => name === head)
  const { geometry, materials } = capGeometry(pieces, bone)
  const cap = new Mesh(geometry, materials)
  cap.name = wornCapName
  cap.castShadow = skin.castShadow
  bone.add(cap)
  cap.userData.worn = { mesh, seat: {}, position: cap.position.clone(), quaternion: cap.quaternion.clone(),
    scale: cap.scale.clone(), center: geometry.boundingBox.getCenter(new Vector3()) }
  mesh.userData.ownCap = { cap, bone, bared: pieces.map(([each]) => [each, each.geometry]) }
  return cap
}

/** The accessory `kapa` of a figure's own modelled cap, its triangles those `isCap` picks, as `wearOwnCap` wears it. */
export const ownCap = isCap => accessory('kapa', 'Kapa', [], mesh => wearOwnCap(mesh, isCap))

/** The worker's cap, a part of his model over his modelled head. */
export const workerCap = ownCap((skin, material) => material === workerCapSlot)

/** Whether a skin of the figure `mesh` draws Tito's marshal's cap, which the commander's clothes take off. */
const wearsMarshalCap = mesh => mesh.getObjectsByProperty('isSkinnedMesh', true).some(({ geometry, material }) =>
  geometry.groups.some(({ materialIndex }) => marshalCap.includes([].concat(material)[materialIndex]?.name)))

/** Tito's commander's partisan cap, which fits him only in clothes without his modelled marshal's cap. */
export const titoCap = { ...commanderCap, fits: mesh => !wearsMarshalCap(mesh) }
