import { rifle } from '/core3d/actor/weaponModels.js'
import { germanMountain } from '/core/actor/uniforms.js'
import pixelDress from '/core3d/actor/characters/pixelDress.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'

const animDict = {
  idle: 'Rifle Aiming Idle',
  walk: 'Rifle Walk',
  run: 'Rifle Run Aim',
  attack: 'Firing Rifle',
  crouchAttack: 'Fire Rifle Crouch',
  // a hit and a fall of their own, so the German rifleman does not react as every other soldier: a short flinch, his
  // rifle kept aimed, as he fights on (owner, 2026-12-02)
  hit: 'Rifle Hit Flinch',
  // as he waits behind cover in Drvar
  crouch: 'Crouching Idle',
  dead: 'Rifle Death',
}

/** The clips of the same rifleman fighting from cover, as Drvar's view of him plays them. */
export const coverClips = { run: 'Rifle Run', crouch: animDict.crouch, aim: animDict.idle, attack: animDict.attack, dead: 'Dying' }

const file = { file: 'german-soldier/model.fbx', angle: Math.PI, prefix: 'character/soldier/', size: 1.8 }
/** The German rifleman with his clips as a character; a game loads only the clips it plays. */
export const meshModel = { ...file, animDict }
/** The same rifleman with only the clips of his fight from cover. */
export const coverModel = { ...file, animDict: coverClips }

/**
 * His pixel art cloth in the canonical feldgrau, with his mountain cap, the first look of the catalog and so his in the
 * games (owner, 2026-12-03).
 */
export const dress = pixelDress({ TexMap: 'german-soldier/german-soldier-pixel-art/uniform-feldgrau.webp' })

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'kar98k', uniform: germanMountain, model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: 'rifle.mp3', dress }

/** The same rifleman with stick grenades. */
export const grenadier = withGrenades(description, 'stick')
