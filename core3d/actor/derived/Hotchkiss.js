import hotchkissTracks from './HotchkissTracks.js'
import tankCondition from './tankCondition.js'
import { hits, toughness } from '/core/gameplay/durability.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/**
 * The Hotchkiss H35, one of the two tanks the partisans took at Kraljevo in 1941, at its real size: the model is in
 * metres, 2.09 m high, its gun ahead along +z. Its turret is the part named `turret`. It wears Dunkelgrau in pixel
 * art, and its markings are add-ons (data/markings.json).
 */
const pixelArt = { file: 'tank/hotchkiss-h35/dunkelgrau.glb', catalogId: 'hotchkiss-h35-3d', size: 2.09, pixelated: true }

/** Its only look; the GLB already wears these pictures, so the tank loads no others (owner). */
export const looks = [{ id: 'pixel', name: 'Pixel art', value: { model: pixelArt } }]

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [pixelArt]

/** How it looks and fights, for a character made of a body and its model: its 37 mm gun fires as the tank's shot. */
export const description = { model: pixelArt, animDict: {}, partMotion: tankCondition(hotchkissTracks),
  deathPose: 'armor', attackSound: gunSounds.cannon.shot, attackProfile: 'cannon',
  cannonFlash: { muzzleNode: 'muzzle' },
  body: { speed: 2, ...toughness('lightTank'), damage: [hits.shell37.damage, hits.shell37.damage], reach: 40, strikeHeight: .796, strikeAhead: 1.43, actions: { attack: .8 } } }
