import { rifle } from '/core3d/actor/weaponModels.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'
const animDict = {
  idle: 'Rifle Idle',
  walk: 'Rifle Walk',
  run: 'Rifle Run',
  attack: 'Firing Rifle',
  // jump: 'Jump Forward',
  // special: 'Toss Grenade',
  hit: 'Hit Reaction',
  dead: falls.standing,
}

const meshModel = { file: 'soldier/model.fbx', angle: Math.PI, animDict, prefix: 'character/soldier/' }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: gunSounds.rifle.shot, body: { reach: 10 } }
