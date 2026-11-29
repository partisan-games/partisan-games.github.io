import { rifle } from '/core3d/actor/weaponModels.js'
import dressSutjeska from './sutjeskaLook.js'

export { partisanOutfits } from './sutjeskaLook.js'

export const animDict = {
  idle: 'Rifle Idle',
  aimIdle: 'Rifle Aiming Idle',
  aimWalk: 'Walking',
  aimRun: 'Rifle Run Aim',
  walk: 'Rifle Walk',
  run: 'Rifle Run',
  attack: 'Firing Rifle',
  // attack2: 'Fire Rifle Crouch',
  jump: 'Jump Forward',
  // crouched, as the escorts of a tank between shots (owner, 2026-11-28)
  crouch: 'Crouching Idle',
  crouchAttack: 'Fire Rifle Crouch',
  hit: 'Hit Reaction',
  dead: 'Dying',
}

export const partisanModel = { file: 'partisan.fbx', angle: Math.PI, prefix: 'character/soldier/', size: 1.8 }
export const partisanTraits = { attackSound: 'rifle.mp3', body: { reach: 50 }, dress: dressSutjeska }
const meshModel = { ...partisanModel, animDict }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'mauserM24', ...partisanTraits, model: meshModel, animDict, twoHandedWeapon: rifle,
  body: { ...partisanTraits.body, aimable: true } }

/**
 * The same partisan with spoon grenades, which he throws as his `special`, a body's `GrenadeHand` lets them go: the
 * whole Mixamo throw, whose hand pulls the pin with the teeth first, as a spoon grenade is set off (owner, 2026-11-30).
 */
const grenadierClips = { ...animDict, special: 'Toss Grenade' }
export const grenadier = { ...description, model: { ...meshModel, animDict: grenadierClips }, animDict: grenadierClips }
