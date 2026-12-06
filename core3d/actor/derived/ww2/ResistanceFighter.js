import { rifle } from '/core3d/actor/weaponModels.js'
const animDict = {
  idle: 'Rifle Idle',
  walk: 'Rifle Walk',
  run: 'Rifle Run',
  attack: 'Firing Rifle',
  // crouched, as the escorts of a tank between shots (owner, 2026-11-28)
  crouch: 'Crouching Idle',
  crouchAttack: 'Fire Rifle Crouch',
  hit: 'Hit Reaction',
  dead: 'Dying',
}

const meshModel = { file: 'resistance-fighter/model.fbx', angle: Math.PI, animDict, prefix: 'character/soldier/', size: 1.8 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/**
 * How it looks, sounds and acts, for a character made of a body and its model. The shared clips were made on shorter
 * legs, so he would sink about 5 cm into the ground in them, but crouched, and less firing crouched or lying dead.
 */
export const description = { firearm: 'mauserM24', model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: 'rifle.mp3',
  raise: .05, clipRaise: { crouch: 0, crouchAttack: .02, dead: .015 } }
