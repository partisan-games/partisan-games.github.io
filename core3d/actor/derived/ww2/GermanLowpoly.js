import drawBothSides from '/core3d/actor/characters/drawBothSides.js'
import { description as rifleman, models as riflemanModels, meshModel as riflemanModel } from './GermanSoldier.js'

/**
 * A simple German rifleman of some seven hundred triangles, his helmet, belt and gas-mask can on him, rigged in
 * Mixamo (owner, 2026-12-02): the German rifleman's clips and rifle on his own model.
 */
export const meshModel = { ...riflemanModel, file: 'german-lowpoly/model.fbx' }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = riflemanModels.map(model => model === riflemanModel ? meshModel : model)

/**
 * How it looks, sounds and acts, for a character made of a body and its model; drawn from inside too, as his boots and
 * pouches are open and showed through (owner, 2026-12-02).
 */
export const description = { ...rifleman, model: meshModel, dress: drawBothSides }
