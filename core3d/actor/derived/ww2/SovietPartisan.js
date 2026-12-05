import { mg42Detailed } from '/core3d/actor/weaponModels.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import dressNikoletina from './nikoletinaLook.js'

const animDict = { hit: 'Hit Reaction', dead: 'Dying' }

/** His model as the other men's, 1.8 m before any pose. */
export const sovietPartisanModel = { file: 'soviet-partisan/model.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI,
  size: 1.8 }

/**
 * Nikoletina as a body, carrying and firing as whatever he holds; a machine gunner, a little taller than the average
 * man (owner, 2026-12-03), about 1.82 m as he stands.
 */
export const nikoletina = { animDict, dress: dressNikoletina, model: { ...sovietPartisanModel, size: 1.86 } }

const degree = Math.PI / 180

/**
 * How he holds a machine gun, moved in his hands so, as `TwoHandedGrip.shift` takes it, as the owner set it in the
 * catalogue for his MG 42 (2026-12-02); the Chetnik made on him holds his MG 34 so too (owner, 2026-12-05).
 */
export const machineGunShift = { aside: .032, yaw: -16 * degree }

const mg42 = { ...mg42Detailed, hold: { ...mg42Detailed.hold, shift: machineGunShift } }

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = armedWith(nikoletina, mg42)

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
