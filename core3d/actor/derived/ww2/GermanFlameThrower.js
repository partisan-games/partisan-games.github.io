import { flameGun } from '/core3d/actor/weaponModels.js'
import wearPartyArmband from '/core3d/actor/derived/ww2/partyArmband.js'
import { blackStriped } from '/core/actor/uniforms.js'
import { gunner } from './GermanMachineGunner.js'

const animDict = {
  idle: 'Machine Gun Idle',
  walk: 'Machine Gun Walk',
  run: 'Rifle Run',
  attack: 'Crouch Rapid Fire',
  attack2: 'Machine Gun Idle',
  hit: 'Hit Reaction',
  dead: 'Crouch Death',
}

/** The SS gunner's figure. */
const meshModel = { ...gunner.model, animDict }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, flameGun]

/** How it looks, sounds and acts, for a character made of a body and its model; it does not turn while it burns. */
export const description = { firearm: 'flammenwerfer35', uniform: blackStriped, model: meshModel, animDict, twoHandedWeapon: flameGun, attackSound: 'fire-swoosh.mp3',
  flame: { weaponMuzzle: true }, dress: wearPartyArmband,
  body: { speed: 1.8, reach: 7, turnWhileAttack: false } }
