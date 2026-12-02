import { rifle } from '/core3d/actor/weaponModels.js'
import wearPartyArmband from '/core3d/actor/derived/ww2/partyArmband.js'
import { germanArmbandField } from '/core/actor/uniforms.js'
const animDict = {
  idle: 'Rifle Aiming Idle',
  walk: 'Rifle Walk',
  run: 'Crouched Run',
  attack: 'Firing Rifle',
  crouchAttack: 'Fire Rifle Crouch',
  hit: 'Hit Reaction',
  dead: 'Death Crouching Headshot Front',
}

const meshModel = { file: 'nazi/model.fbx', animDict, prefix: 'character/soldier/', angle: Math.PI, size: 1.8 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'kar98k', uniform: germanArmbandField, model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: 'rifle.mp3', raise: .1,
  body: { speed: 1.75 }, dress: wearPartyArmband }
