import { luger } from '/core3d/actor/weaponModels.js'
import { germanSecurityAgent } from '/core/actor/uniforms.js'
const animDict = {
  idle: 'Standing Idle',
  walk: 'Standard Walk',
  run: 'Pistol Run',
  attack: 'Shooting',
  pursue: 'Pistol Walk',
  hit: 'Pistol Hit Reaction',
  dead: 'Dying',
}

const meshModel = { file: 'nazi-agent.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI + .3, size: 1.8 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, luger]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'luger', uniform: germanSecurityAgent, model: meshModel, animDict, rightHandWeapon: luger, attackSound: 'rifle.mp3', body: { reach: 10 } }
