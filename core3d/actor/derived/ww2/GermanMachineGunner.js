import { mg42 } from '/core3d/actor/weaponModels.js'
import { blackStriped } from '/core/actor/uniforms.js'

const animDict = {
  idle: 'Machine Gun Idle',
  walk: 'Machine Gun Walk',
  run: 'Rifle Run',
  attack: 'Crouch Rapid Fire',
  hit: 'Hit Reaction',
  dead: 'Crouch Death',
}

export const meshModel = { file: 'german-machine-gunner/model.fbx', animDict, prefix: 'character/soldier/', angle: Math.PI }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, mg42]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'mg42', uniform: blackStriped, model: meshModel, animDict, twoHandedWeapon: mg42, attackSound: 'rifle-burst.mp3', body: { speed: 1.8 } }
