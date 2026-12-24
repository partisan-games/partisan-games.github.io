import { luger } from '/core3d/actor/weaponModels.js'
import { dressSSOfficerPixelOf } from '/core3d/actor/derived/ww2/ssOfficerLook.js'
import { prinzEugen } from '/core3d/actor/derived/ww2/ssUnits.js'
import { waffenSSOfficerGreatcoat } from '/core/actor/soldiers/uniforms.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { motionHips } from '/core3d/loaders.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'

// he walks with his pistol raised
const animDict = {
  idle: 'Dwarf Idle',
  walk: 'Pistol Walk',
  special: 'Yelling',
  hit: 'Hit Reaction Pistol',
  dead: falls.standing,
}

// the shared clips fitted to his hips, which stand higher than those of the rig they were made on
// his model's own pictures, which his pixel art draws over or takes off, are not loaded (owner)
const covered = ['2535cd60', '27d6d780', '27d6db40', '27d6dde0', '2899ca00', '2cefef40', '2cf00a20', '2d135560', '2d1357e0',
  '33911f20'].map(picture => `${picture}.webp`)
const meshModel = { file: 'nazi-officer/model.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI + .3, size: 2, motionHips,
  missingPictures: covered }

/**
 * His only look (owner, 2026-12-20), his greatcoat in pixel art (owner, 2026-12-10) with the badges of an officer of the
 * Waffen-SS (owner, 2026-12-03), by the `unit` whose badges he wears, Prinz Eugen's unless a level or the catalog names
 * another, and a `face` over his own.
 */
export const looks = [
  { id: 'pixel-art', name: 'Pixel art', uniform: waffenSSOfficerGreatcoat,
    dressOf: ({ unit = prinzEugen, face } = {}) => dressSSOfficerPixelOf({ unit, face }) },
]

/** The officer as a body, before his pistol. */
const officer = { uniform: looks[0].uniform, model: meshModel, animDict, attackSound: gunSounds.rifle.shot, body: { speed: 1.9 } }

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = armedWith(officer, luger)

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
