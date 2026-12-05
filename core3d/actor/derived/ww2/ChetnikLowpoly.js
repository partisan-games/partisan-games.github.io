import { description as chetnik } from './Chetnik.js'

/**
 * A simple Chetnik rifleman of some eight hundred triangles, made of the simple German one by
 * scripts/build-chetnik-lowpoly.py: his šajkača with the royal cockade, his beard and his grey olive uniform; the
 * Chetnik's clips and rifle.
 */
export const meshModel = { ...chetnik.model, file: 'chetnik-lowpoly/model.fbx' }

/** The same in a šubara of black sheepskin, as the Chetnik machine gunner wears it. */
export const subaraModel = { ...meshModel, file: 'chetnik-lowpoly/subara.fbx' }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, chetnik.twoHandedWeapon]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { ...chetnik, model: meshModel }
