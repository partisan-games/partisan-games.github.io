import { berthier } from '/core3d/actor/weaponModels.js'
import { partisanModel, partisanTraits } from './Partisan.js'
import { falls } from '/core3d/actor/characters/falls.js'

export const animDict = {
  idle: 'Rifle Aiming Idle',
  walk: 'Walking',
  run: 'Rifle Run Aim',
  jump: 'Jump Forward',
  attack: 'Firing Rifle',
  dead: falls.standing,
}

const meshModel = { ...partisanModel, animDict }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, berthier]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'berthier', model: meshModel, animDict, twoHandedWeapon: berthier, ...partisanTraits }
