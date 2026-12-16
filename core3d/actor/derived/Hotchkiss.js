import hotchkissTracks from './HotchkissTracks.js'
import tankCondition from './tankCondition.js'
import { hits, toughness } from '/core/gameplay/durability.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/**
 * The Hotchkiss H35, one of the two tanks the partisans took at Kraljevo in 1941, at its real size: the model is in
 * metres, 2.09 m high, its gun ahead along +z. Its turret is the part named `turret`. It wears plain Dunkelgrau in pixel
 * art, and its markings are add-ons (data/markings.json).
 */
const meshModel = { file: 'tank/hotchkiss-h35/dunkelgrau.glb', size: 2.09, pixelated: true }

const painted = maps => ({ ...meshModel, materials: Object.fromEntries(Object.entries(maps)
  .map(([name, file]) => [name, { map: `tank/hotchkiss-h35/${file}`, pixelated: true }])) })

const pixelArt = painted({ body: 'hybrid-body.webp', running_g: 'hybrid-running-gear.webp', tower: 'hybrid-turret.webp' })

/** Catalogue paint choices share the same geometry, AO, tracks and separate insignia. */
export const looks = [
  { id: 'pixel', name: 'Pixel art', value: { model: pixelArt } },
  { id: 'detail', name: 'Detaljna', value: { model: painted({
    body: 'detail-body.webp', running_g: 'detail-running-gear.webp', tower: 'detail-turret.webp',
  }) } },
  { id: 'original', name: 'Osnovna', value: { model: painted({
    body: 'art-source/dunkelgrau-body.webp', running_g: 'art-source/dunkelgrau-running-gear.webp',
    tower: 'art-source/dunkelgrau-turret.webp',
  }) } },
]

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [pixelArt]

/** How it looks and fights, for a character made of a body and its model: its 37 mm gun fires as the tank's shot. */
export const description = { model: pixelArt, animDict: {}, partMotion: tankCondition(hotchkissTracks),
  deathPose: 'armor', attackSound: gunSounds.cannon.shot, attackProfile: 'cannon',
  cannonFlash: { muzzleNode: 'muzzle' },
  body: { speed: 2, ...toughness('lightTank'), damage: [hits.shell37.damage, hits.shell37.damage], reach: 40, strikeHeight: .796, strikeAhead: 1.43, actions: { attack: .8 } } }
