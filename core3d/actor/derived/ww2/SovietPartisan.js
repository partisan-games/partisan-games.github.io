import { mg42Detailed } from '/core3d/actor/weaponModels.js'
import armedWith, { playing } from '/core3d/actor/characters/armedWith.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import dressNikoletina from './nikoletinaLook.js'

const animDict = { hit: 'Hit Reaction', dead: 'Dying' }

/** Nikoletina as a body, carrying and firing as whatever he holds. */
export const nikoletina = { animDict, dress: dressNikoletina,
  model: { file: 'soviet-partisan/model.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI, size: 1.8 } }

const degree = Math.PI / 180

/** His MG 42, moved in his hands so, as `TwoHandedGrip.shift` takes it, as the owner set it in the catalogue (2026-12-02). */
const mg42 = { ...mg42Detailed, hold: { ...mg42Detailed.hold, shift: { aside: .032, yaw: -16 * degree } } }

/** How it looks, sounds and acts, for a character made of a body and its model. */
// crouched with it, as the escorts of a tank between shots (owner, 2026-11-28)
export const description = playing(armedWith(nikoletina, mg42), { crouch: 'Crouching Idle' })

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
