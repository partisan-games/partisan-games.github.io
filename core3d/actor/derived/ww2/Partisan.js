import { rifle } from '/core3d/actor/weaponModels.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'
import pixelDress from '/core3d/actor/characters/pixelDress.js'
import pixelOutfit from '/core3d/actor/characters/pixelOutfit.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'

export { partisanOutfits } from './sutjeskaLook.js'

export const animDict = {
  idle: 'Rifle Idle',
  aimIdle: 'Rifle Aiming Idle',
  aimWalk: 'Walking',
  aimRun: 'Rifle Run Aim',
  walk: 'Rifle Walk',
  run: 'Rifle Run',
  attack: 'Firing Rifle',
  jump: 'Jump Forward',
  // crouched, as the escorts of a tank between shots (owner, 2026-11-28)
  crouch: 'Crouching Idle',
  crouchAttack: 'Fire Rifle Crouch',
  hit: 'Hit Reaction',
  dead: falls.standing,
  crouchDead: falls.crouched,
}

/** His own face and eyes, which his pixel art draws over: only a look that shows them loads them (`kocaOwnFace`). */
const ownFace = { Tex_0534_0_dds: '5.webp', Tex_0532_0_dds: '01.webp' }
export const partisanModel = { file: 'partisan/model.fbx', catalogId: 'partizan-3d', angle: Math.PI, prefix: 'character/soldier/', size: 1.8,
  missingPictures: Object.values(ownFace) }
/** The dress of his own face and eyes, for the looks that do not draw them. */
export const kocaOwnFace = pixelDress(Object.fromEntries(Object.entries(ownFace)
  .map(([material, file]) => [material, `partisan/${file}`])))
/**
 * Koča's own looks, the first his default: what the games show and the catalogue shows first (owner, 2026-12-10).
 * The catalogue adds the partisan looks of `partisanLooks` after them.
 */
export const looks = [{ id: 'pixel-art', name: 'Pixel art', dress: pixelOutfit({
  '_1___Default': 'partisan/sutjeska-pixel-art/uniform.webp',
  Tex_0534_0_dds: 'partisan/sutjeska-pixel-art/face.webp',
  Tex_0532_0_dds: 'partisan/sutjeska-pixel-art/eyes.webp',
}) }]
export const partisanTraits = { attackSound: gunSounds.rifle.shot, body: { reach: 50 } }
const meshModel = { ...partisanModel, animDict }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'mauserM24', ...partisanTraits, model: meshModel, animDict, twoHandedWeapon: rifle,
  body: { ...partisanTraits.body, aimable: true } }

/** Koča's pixel art portrait of 1943, his other face (owner, 2026-12-03): his face and eyes, over whatever he wears. */
export const kocaPortrait = pixelDress({
  Tex_0534_0_dds: 'partisan/sutjeska-pixel-art/face-koca-1943.webp',
  Tex_0532_0_dds: 'partisan/sutjeska-pixel-art/eyes-koca-1943.webp',
})

/** The same partisan with spoon grenades. */
export const grenadier = withGrenades(description, 'spoon')
