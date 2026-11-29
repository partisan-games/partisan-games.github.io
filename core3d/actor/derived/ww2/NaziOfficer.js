import { luger } from '/core3d/actor/weaponModels.js'
import { blackSS } from '/core/actor/uniforms.js'

export const animDict = {
  idle: 'Dwarf Idle',
  walk: 'Pistol Walk',
  run: 'Pistol Run',
  attack: 'Shooting',
  special: 'Yelling',
  hit: 'Hit Reaction Pistol',
  dead: 'Standing React Death Backward',
}

const meshModel = { file: 'nazi-officer.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI + .3, size: 2 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, luger]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'luger', uniform: blackSS, model: meshModel, animDict, rightHandWeapon: luger, attackSound: 'rifle.mp3', body: { speed: 1.9, reach: 10 } }
