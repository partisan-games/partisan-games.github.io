import { luger } from '/core3d/actor/weaponModels.js'
import { civilianSuit } from '/core/actor/soldiers/uniforms.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'

// he strolls with his pistol down, and raises it to pursue
const animDict = {
  idle: 'Standing Idle',
  walk: 'Standard Walk',
  pursue: 'Pistol Walk',
  hit: 'Pistol Hit Reaction',
  dead: falls.standing,
}

const meshModel = { file: 'nazi-agent/model.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI + .3, size: 1.8 }

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = armedWith({ uniform: civilianSuit, model: meshModel, animDict, attackSound: gunSounds.rifle.shot }, luger)

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
