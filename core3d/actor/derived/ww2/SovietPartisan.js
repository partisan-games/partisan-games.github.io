import { mg42 as plainMg42 } from '/core3d/actor/weaponModels.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { dressNikoletinaPortrait } from './nikoletinaLook.js'
import pixelOutfit from '/core3d/actor/characters/pixelOutfit.js'
import { falls } from '/core3d/actor/characters/falls.js'

const animDict = { hit: 'Hit Reaction', dead: falls.standing }

/** His model as the other men's, 1.8 m before any pose. */
export const sovietPartisanModel = { file: 'soviet-partisan/model.fbx', catalogId: 'sovjetski-partizan-3d',
  prefix: 'character/soldier/', animDict, angle: Math.PI,
  size: 1.8 }

/**
 * Nikoletina as a body, carrying and firing as whatever he holds; a machine gunner, a little taller than the average
 * man (owner, 2026-12-03), about 1.82 m as he stands.
 */
export const nikoletina = { animDict, model: { ...sovietPartisanModel, size: 1.86 } }

const degree = Math.PI / 180

/**
 * How he holds a machine gun, moved in his hands so, as `TwoHandedGrip.shift` takes it, as the owner set it in the
 * catalogue for his MG 42 (2026-12-02); the Chetnik made on him holds his MG 34 so too (owner, 2026-12-05).
 */
export const machineGunShift = { aside: .032, yaw: -16 * degree }

const mg42 = { ...plainMg42, hold: { ...plainMg42.hold, shift: machineGunShift } }

/**
 * Nikoletina's looks, the first his default: what the games show and the catalogue shows first (owner, 2026-12-10).
 * Each is his pixel art over his own wool, whose cut the pictures follow.
 */
export const looks = [
  { id: 'siva-pixel-art', name: 'Siva', dress: pixelOutfit({ TexMap: 'soviet-partisan/nikoletina-grey-pixel-art.webp' },
    { untinted: true, shape: dressNikoletinaPortrait }) },
  { id: 'pixel-art', name: 'Teget', dress: pixelOutfit({ TexMap: 'soviet-partisan/nikoletina-pixel-art-clean.webp' },
    { untinted: true, shape: dressNikoletinaPortrait }) },
]

/**
 * How it looks, sounds and acts, for a character made of a body and its model; the Chetnik gunner made on him takes
 * `nikoletina`, in his own wool.
 */
export const description = armedWith(nikoletina, mg42)

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
