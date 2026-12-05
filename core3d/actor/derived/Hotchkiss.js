import hotchkissTracks from './HotchkissTracks.js'
import tankCondition from './tankCondition.js'
import { hits, toughness } from '/core/gameplay/durability.js'

/**
 * The Hotchkiss H35, one of the two tanks the partisans took at Kraljevo in 1941, at its real size: the model is in
 * metres, 2.09 m high, its gun ahead along +z. Its turret is the part named `turret`. It wears the insurgents' paint:
 * plain Dunkelgrau with a red star on one side and the Serbian tricolour on the other (owner).
 */
const meshModel = { file: 'tank/hotchkiss-h35/ustanicki-dunkelgrau.glb', size: 2.09 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel]

/** How it looks and fights, for a character made of a body and its model: its 37 mm gun fires as the tank's shot. */
export const description = { model: meshModel, animDict: {}, partMotion: tankCondition(hotchkissTracks),
  deathPose: 'armor', attackSound: 'cannon-shot.mp3', attackProfile: 'cannon',
  cannonFlash: { muzzleNode: 'muzzle' },
  body: { speed: 2, ...toughness('lightTank'), damage: [hits.shell37.damage, hits.shell37.damage], reach: 40, strikeHeight: .796, strikeAhead: 1.43, actions: { attack: .8 } } }
