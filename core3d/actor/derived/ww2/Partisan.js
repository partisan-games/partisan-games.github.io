import { rifle } from '/core3d/actor/weaponModels.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'
import dressSutjeska from './sutjeskaLook.js'
import pixelDress from '/core3d/actor/characters/pixelDress.js'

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
  dead: 'Dying',
}

export const partisanModel = { file: 'partisan/model.fbx', angle: Math.PI, prefix: 'character/soldier/', size: 1.8 }
export const partisanTraits = { attackSound: 'rifle.mp3', body: { reach: 50 }, dress: dressSutjeska }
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

/** The faces of `description`'s figure, as its dresses: his own, and his portrait over the rest of his dress. */
export const kocaFacesOf = ({ dress }) => [dress, mesh => {
  dress?.(mesh)
  kocaPortrait(mesh)
}]

/** The same partisan with spoon grenades. */
export const grenadier = withGrenades(description, 'spoon')
