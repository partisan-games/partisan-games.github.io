import { rifle } from '/core3d/actor/weaponModels.js'
import { dressSSRiflemanCamouflageOf, dressSSRiflemanOf, dressSSRiflemanPixelOf, dressSSRiflemanSnowOf }
  from '/core3d/actor/derived/ww2/ssRiflemanLook.js'
import { waffenSSGreatcoat, waffenSSGreatcoatCamouflage, waffenSSSnow } from '/core/actor/soldiers/uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'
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

const meshModel = { file: 'nazi/model.fbx', animDict, prefix: 'character/soldier/', angle: Math.PI, size: 1.8 }

/**
 * His looks, the first his default: what the games show and the catalog shows first. His feldgrau greatcoat of the
 * Waffen-SS, his grey one with the party's armband gone, in pixel art first (owner, 2026-12-10); and the same greatcoat
 * with his helmet's cover in Platanen or in white (owner, 2026-12-03).
 */
export const looks = [
  { id: 'pixel-art', name: 'Pixel art', uniform: waffenSSGreatcoat, dressOf: dressSSRiflemanPixelOf },
  { id: 'feldgrau', name: 'Feldgrau', uniform: waffenSSGreatcoat, dressOf: dressSSRiflemanOf },
  { id: 'maskirna', name: 'Maskirna', uniform: waffenSSGreatcoatCamouflage, dressOf: dressSSRiflemanCamouflageOf },
  { id: 'zimska', name: 'Zimska', uniform: waffenSSSnow, dressOf: dressSSRiflemanSnowOf },
]

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'kar98k', uniform: waffenSSGreatcoat, model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: gunSounds.rifle.shot, raise: .1,
  body: { speed: 1.75 } }
