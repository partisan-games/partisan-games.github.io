import { rifle } from '/core3d/actor/weaponModels.js'
import pixelOutfit from '/core3d/actor/characters/pixelOutfit.js'
import shapeSavoBlouse from './savoBlouse.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'
const animDict = {
  idle: 'Rifle Idle',
  walk: 'Rifle Walk',
  run: 'Rifle Run',
  attack: 'Firing Rifle',
  // jump: 'Jump Forward',
  // special: 'Toss Grenade',
  // crouched, as the escorts of a tank between shots (owner, 2026-11-28)
  crouch: 'Crouching Idle',
  crouchAttack: 'Fire Rifle Crouch',
  hit: 'Hit Reaction',
  dead: falls.standing,
  crouchDead: falls.crouched,
}

const meshModel = { file: 'partisan-lowpoly/model.fbx', angle: Math.PI, animDict, prefix: 'character/soldier/', size: 1.8 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
const savoPixelMaps = {
  'army.green': 'partisan-lowpoly/savo-pixel-art/uniform.webp',
  skin: 'partisan-lowpoly/savo-pixel-art/face-portret-1943.webp',
  brown: 'partisan-lowpoly/savo-pixel-art/hair-and-leather.webp',
  // the same trousers, with their folds, under either blouse
  'navy.blue': 'partisan-lowpoly/savo-pixel-art/trousers-folds.webp',
}
/**
 * Sava's pixel art clothes, `clothes` the maps by material in place of his olive ones: his blouse closed at the back,
 * and his clothes seen from both sides, as his sleeves open in a step (owner, 2026-12-03).
 */
export const savaPixel = clothes => pixelOutfit({ ...savoPixelMaps, ...clothes },
  { untinted: true, bothSides: true, shape: shapeSavoBlouse })

/** His previous face, kept for comparison with the approved default portrait of 1943. */
export const savaOriginalFace = pixelOutfit({ skin: 'partisan-lowpoly/savo-pixel-art/face.webp' }, { untinted: true })

/**
 * Sava's own looks, the first his default: what the games show and the catalogue shows first (owner, 2026-12-10); the
 * catalogue adds his looks in the colours of `partisanLooks` after them.
 */
export const looks = [
  // his pixel art blouse in the project's SMB, of scripts/uniform_colors.py (owner, 2026-12-03)
  { id: 'smb', name: 'SMB', dress: savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-smb-back.webp' }) },
  { id: 'maslinasta', name: 'Maslinasta', dress: savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-folds-back.webp' }) },
]

export const description = { firearm: 'mauserM24', model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: gunSounds.rifle.shot }
