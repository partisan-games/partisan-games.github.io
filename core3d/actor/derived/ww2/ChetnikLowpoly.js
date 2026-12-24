import { Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { accessory } from '/core3d/actor/characters/accessories.js'
import { tuneWornCap, wornCapName } from './PartisanCap.js'
import { description as chetnik } from './Chetnik.js'
import { meshModel as germanModel } from './GermanLowpoly.js'
import { takeOffGasCan, takeOffHelmet } from '/core3d/actor/characters/germanHelmet.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'

/**
 * The simple German rifleman's body and file, his helmet taken off, at the Germans' scale: 1.8 m of his 171.1 units with
 * the helmet, so the cap on his head does not shrink him (owner: one enemy body everywhere, 2026-12-19).
 */
export const meshModel = { ...chetnik.model, file: germanModel.file, catalogId: 'cetnik-lowpoly-3d',
  scale: 1.8 / 171.1, forearmTwist: germanModel.forearmTwist, ownPictures: false }
/** The Chetnik's uniform, face and gear, one picture on the German body's atlas. */
const uniform = { 'mat_0-1507eda0.jpg': 'chetnik-lowpoly/1507eda0.webp' }
export const headwearModel = { file: 'character/soldier/chetnik-lowpoly/headwear.glb', scale: 1 }

/** The two caps share the uniform atlas and attach in the head bone's local frame. */
const cap = (id, name, shift) => accessory(id, name, [headwearModel], mesh => {
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  const head = skin.skeleton.bones.find(bone => bone.name === 'mixamorigHead')
  const worn = loadedModel(headwearModel).getObjectByName(id).clone()
  worn.name = wornCapName
  worn.material = [skin.material].flat()[0]
  worn.geometry.computeBoundingBox()
  worn.userData.worn = { mesh, seat: { tuck: false, shift }, position: worn.position.clone(),
    quaternion: worn.quaternion.clone(), scale: worn.scale.clone(), center: worn.geometry.boundingBox.getCenter(new Vector3()) }
  head.add(worn)
  if (shift) tuneWornCap(worn, {})
  return worn
}, 'pokrivalo')

export const subara = cap('subara', 'Šubara', { size: .94, forward: -.006 })
export const sajkaca = cap('sajkaca', 'Šajkača', { size: .87, up: .006, forward: -.01, aside: 0, tilt: 0 })

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, headwearModel, chetnik.twoHandedWeapon]

/** How it looks, sounds and acts; without the German gas-mask can behind his belt (owner, 2026-12-20). */
export const description = { ...chetnik, model: meshModel, dress(mesh, textures) {
  takeOffHelmet(mesh)
  takeOffGasCan(mesh)
  dressFighter(mesh, uniform, textures)
} }
