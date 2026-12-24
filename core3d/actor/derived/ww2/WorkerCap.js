import { Box3, Group, Mesh } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import pixelDress from '/core3d/actor/characters/pixelDress.js'
import { workerCapSlot, workerCaps, workerOwnCap } from './partisanLooks.js'
import { description as fighter } from './ResistanceFighter.js'

export const models = [fighter.model]

/** The cap of the worker's figure as it was loaded: its part of him, with his own material. */
const ownCap = () => loadedModel(fighter.model).getObjectsByProperty('isSkinnedMesh', true)
  .find(({ material }) => material.name === workerCapSlot)

// the material each cap was loaded with
const ownMaterials = new WeakMap()
// one pixel art dress for each picture, so that every cap in it shares its material
const pixelDresses = new Map()
const pixelDressOf = picture => {
  if (!pixelDresses.has(picture)) pixelDresses.set(picture, pixelDress({ [workerCapSlot]: picture }))
  return pixelDresses.get(picture)
}

/** The worker's cap in `mesh`, his figure or the cap alone, put in `look` of `workerCaps`; `textures` keeps its pictures. */
export function dressWorkerCap(mesh, look, textures) {
  const { pixel, swatch } = workerCaps[look] ?? workerCaps.osnovna
  mesh.traverse(part => {
    if (!part.isMesh || part.material.name !== workerCapSlot) return
    // the material it was loaded with, before any look
    if (!ownMaterials.has(part)) ownMaterials.set(part, part.material)
    part.material = ownMaterials.get(part)
    if (swatch !== undefined) dressFighter(part, { [workerCapSlot]: swatch }, textures)
    pixelDressOf(pixel ?? workerOwnCap)(part)
    if (pixel) part.material.color.setHex(0xffffff)
  })
}

/** The worker's cap on its own, in `look` of `workerCaps`, as big as on him, set down on the ground. */
export default class WorkerCap {
  constructor(look = 'pixel-art') {
    const own = ownCap()
    own.parent.updateMatrixWorld(true)
    const cap = new Mesh(own.geometry, own.material)
    dressWorkerCap(cap, look)
    cap.castShadow = true
    cap.applyMatrix4(own.matrixWorld)
    // turned with its peak, which on him looks along -z, towards the catalogue's camera
    this.mesh = new Group().add(cap)
    this.mesh.rotation.y = -Math.PI / 2
    this.mesh.name = 'Radnička kapa'
    this.mesh.updateMatrixWorld(true)
    this.mesh.position.y = -new Box3().setFromObject(cap).min.y
  }
}
