import { luger } from '/core3d/actor/weaponModels.js'
import dressSSOfficer from '/core3d/actor/derived/ww2/ssOfficerLook.js'
import { waffenSSOfficerGreatcoat } from '/core/actor/uniforms.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { motionHips } from '/core3d/loaders.js'

// he walks with his pistol raised
const animDict = {
  idle: 'Dwarf Idle',
  walk: 'Pistol Walk',
  special: 'Yelling',
  hit: 'Hit Reaction Pistol',
  dead: 'Standing React Death Backward',
}

// the shared clips fitted to his hips, which stand higher than those of the rig they were made on
const meshModel = { file: 'nazi-officer/model.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI + .3, size: 2, motionHips }

/** The officer as a body, before his pistol. */
const officer = { uniform: waffenSSOfficerGreatcoat, model: meshModel, animDict, attackSound: 'rifle.mp3', body: { speed: 1.9 },
  dress: dressSSOfficer }

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = armedWith(officer, luger)

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
