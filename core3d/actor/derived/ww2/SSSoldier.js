import { rifle } from '/core3d/actor/weaponModels.js'
import { dressSSRiflemanCamouflageOf, dressSSRiflemanPixelOf, dressSSRiflemanSnowOf, ssRiflemanOwnPictures }
  from '/core3d/actor/derived/ww2/ssRiflemanLook.js'
import { waffenSSGreatcoat, waffenSSGreatcoatCamouflage, waffenSSSnow } from '/core/actor/soldiers/uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'
import { BufferGeometry } from 'three'
import { ownPiece, takeOffPiece } from '/core3d/actor/characters/materialPiece.js'
const animDict = {
  idle: 'Rifle Aiming Idle',
  walk: 'Rifle Walk',
  run: 'Crouched Run',
  attack: 'Firing Rifle',
  crouchAttack: 'Fire Rifle Crouch',
  // a short flinch, his rifle kept aimed, as he fights on (owner, 2026-12-02)
  hit: 'Rifle Hit Flinch',
  dead: falls.crouched,
}

const meshModel = { file: 'nazi/model.fbx', animDict, prefix: 'character/soldier/', angle: Math.PI, size: 1.8,
  missingPictures: ssRiflemanOwnPictures }

// his pack and the blanket rolled under it, each drawn by a material of its own
const packMaterial = /^mat_(4|7)-/
/** His pack, part of his own mesh, taken off it and offered as an accessory (owner, 2026-12-20). */
export const ownPack = ownPiece('ranac', 'Ranac', packMaterial)

// his pouches: those on his belt in front, and one high on his back, behind him (+x), which stood as a hump without
// his pack (owner, 2026-12-20)
const pouchMaterial = /^mat_9-/
const trimmed = new WeakMap()

/** `geometry` without the triangles of his pouch on his back, sharing its attributes; made once for each geometry. */
function withoutBackPouch(geometry, materials) {
  if (!trimmed.has(geometry)) {
    const { index, attributes: { position } } = geometry
    const result = new BufferGeometry()
    for (const [name, attribute] of Object.entries(geometry.attributes)) result.setAttribute(name, attribute)
    result.morphAttributes = geometry.morphAttributes
    result.userData = { ...geometry.userData }
    const indices = [], at = i => index ? index.getX(i) : i
    for (const group of geometry.groups) {
      const pouch = pouchMaterial.test(materials[group.materialIndex]?.name ?? ''), start = indices.length
      for (let i = group.start; i < group.start + group.count; i += 3) {
        const corners = [at(i), at(i + 1), at(i + 2)]
        if (pouch && corners.reduce((sum, corner) => sum + position.getX(corner), 0) > 0) continue
        indices.push(...corners)
      }
      result.addGroup(start, indices.length - start, group.materialIndex)
    }
    result.setIndex(indices)
    result.computeBoundingBox()
    result.computeBoundingSphere()
    trimmed.set(geometry, result)
    trimmed.set(result, result)
  }
  return trimmed.get(geometry)
}

/**
 * `dressOf` of a look, which takes his pack and the pouch on his back off before the clothes, as these rename the
 * materials they are found by.
 */
const withoutPack = dressOf => options => {
  const dress = dressOf(options)
  return (mesh, ...rest) => {
    takeOffPiece(mesh, packMaterial)
    const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
    skin.geometry = withoutBackPouch(skin.geometry, [skin.material].flat())
    dress(mesh, ...rest)
  }
}

/**
 * His looks, the first his default: what the games show and the catalog shows first. His feldgrau greatcoat of the
 * Waffen-SS, his grey one with the party's armband gone, in pixel art only (owner, 2026-12-10, 2026-12-20); and the same greatcoat
 * with his helmet's cover in Platanen or in white (owner, 2026-12-03).
 */
export const looks = [
  { id: 'feldgrau', name: 'Feldgrau', uniform: waffenSSGreatcoat, dressOf: dressSSRiflemanPixelOf },
  { id: 'maskirna', name: 'Maskirna', uniform: waffenSSGreatcoatCamouflage, dressOf: dressSSRiflemanCamouflageOf },
  { id: 'zimska', name: 'Zimska', uniform: waffenSSSnow, dressOf: dressSSRiflemanSnowOf },
].map(look => ({ ...look, dressOf: withoutPack(look.dressOf) }))

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'kar98k', uniform: waffenSSGreatcoat, model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: gunSounds.rifle.shot, raise: .1,
  body: { speed: 1.75 } }
