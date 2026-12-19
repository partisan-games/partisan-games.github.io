import { Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { accessory } from '/core3d/actor/characters/accessories.js'
import { tuneWornCap, wornCapName } from './PartisanCap.js'
import { description as chetnik } from './Chetnik.js'

// Keep the original height with the shubara now mounted on the head bone.
export const meshModel = { ...chetnik.model, file: 'chetnik-lowpoly/model.fbx', catalogId: 'cetnik-lowpoly-3d',
  scale: 1.8 / 172.9, forearmTwist: .5 }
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

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { ...chetnik, model: meshModel }
