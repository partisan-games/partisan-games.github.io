import { luger } from '/core3d/actor/weaponModels.js'
import { dressSSOfficerOf, dressSSOfficerPixelOf, dressSSOfficerLeatherOf } from '/core3d/actor/derived/ww2/ssOfficerLook.js'
import { prinzEugen } from '/core3d/actor/derived/ww2/ssUnits.js'
import { blackSS, waffenSSOfficerGreatcoat } from '/core/actor/soldiers/uniforms.js'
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
const meshModel = { file: 'nazi-officer/model.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI + .3, size: 2, motionHips }

/**
 * His looks, the first his default: what the games show and the catalog shows first. Each dresses him by the `unit`
 * whose badges he wears, Prinz Eugen's unless a level or the catalog names another, and a `face` over his own. His
 * greatcoat in pixel art is his default (owner, 2026-12-10); in it and the feldgrau greatcoat he wears the badges of an
 * officer of the Waffen-SS (owner, 2026-12-03), in the leather coat of his model the party's armband.
 */
export const looks = [
  { id: 'pixel-art', name: 'Pixel art', uniform: waffenSSOfficerGreatcoat,
    dressOf: ({ unit = prinzEugen, face } = {}) => dressSSOfficerPixelOf({ unit, face }) },
  { id: 'feldgrau', name: 'Feldgrau', uniform: waffenSSOfficerGreatcoat,
    dressOf: ({ unit = prinzEugen, face } = {}) => dressSSOfficerOf({ unit, face }) },
  { id: 'kozni-mantil', name: 'Kožni mantil', uniform: blackSS, dressOf: dressSSOfficerLeatherOf },
]

/** The officer as a body, before his pistol. */
const officer = { uniform: looks[0].uniform, model: meshModel, animDict, attackSound: gunSounds.rifle.shot, body: { speed: 1.9 } }

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = armedWith(officer, luger)

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
