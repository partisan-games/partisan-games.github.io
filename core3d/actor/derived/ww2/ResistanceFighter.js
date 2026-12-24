import { rifle } from '/core3d/actor/weaponModels.js'
import pixelDress from '/core3d/actor/characters/pixelDress.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'
const animDict = {
  idle: 'Rifle Idle',
  walk: 'Rifle Walk',
  run: 'Rifle Run',
  attack: 'Firing Rifle',
  // crouched, as the escorts of a tank between shots (owner, 2026-11-28)
  crouch: 'Crouching Idle',
  crouchAttack: 'Fire Rifle Crouch',
  hit: 'Hit Reaction',
  dead: falls.standing,
  crouchDead: falls.crouched,
}

/** His own shirt and trousers pictures, which every look of his draws in other pictures, so none loads them. */
export const workerCovered = ['27374EA0.webp', '27375500.webp', '27374460.webp', '27373E00.webp']

const meshModel = { file: 'resistance-fighter/model.fbx', angle: Math.PI, animDict, prefix: 'character/soldier/', size: 1.8,
  missingPictures: workerCovered, mergeAlike: true }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/**
 * How it looks, sounds and acts, for a character made of a body and its model. The shared clips were made on shorter
 * legs, so he would sink about 5 cm into the ground in them, but crouched, and less firing crouched or lying dead.
 */
/** The materials of his clothes, face and cap in the model, which his looks dress. */
export const workerSlots = { shirt: 'mat_15-27374EA0.jpg', trousers: 'mat_9-27375500.jpg', face: 'mat_12-27374460.jpg',
  cap: 'mat_11-27373E00.jpg', nape: 'mat_14-color_0.467440-0.467440-0.467440.jpg' }
const { shirt, trousers, cap, nape } = workerSlots
// the worker's own clothes in pixel art, his face chosen apart (owner, 2026-12-03)
export const workerPixelMaps = {
  [nape]: 'resistance-fighter/crni-pixel-art/nape.webp',
  [shirt]: 'resistance-fighter/crni-pixel-art/shirt.webp',
  [trousers]: 'resistance-fighter/crni-pixel-art/trousers.webp',
}
/** His cap in pixel art, with its star. */
export const workerCapPixelArt = 'resistance-fighter/worker-cap-star/pixel-art.webp'

/**
 * His default look, what the games show and the catalogue shows first (owner, 2026-12-10): his clothes and cap in pixel
 * art. His other looks are the worker's of `partisanLooks`.
 */
export const looks = [{ id: 'plava', name: 'Pixel plava', dress: pixelDress({ ...workerPixelMaps, [cap]: workerCapPixelArt }) }]

export const description = { firearm: 'mauserM24', model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: gunSounds.rifle.shot,
  raise: .05, clipRaise: { crouch: 0, crouchAttack: .02, dead: .015 } }
