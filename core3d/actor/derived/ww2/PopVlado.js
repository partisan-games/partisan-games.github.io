import { mp40 } from '/core3d/actor/weaponModels.js'
import { capped, degree, figure, holding } from './partisanFigure.js'
import untintedPixelDress from '/core3d/actor/characters/untintedPixelDress.js'
import { ownPiece, takeOffPiece } from '/core3d/actor/characters/materialPiece.js'

// the materials whose textures carry his clothes and the blanket on his pack
const body = 'mat_3-winston_body.jpg'
const pack = 'mat_0-winston_backpack.jpg'

/** His pixel art pictures, by the materials they show on: his clothes, his pack, his face and his hair. */
export const pixelArtMaps = {
  [pack]: 'winston/maslinasta-bluza-0-art.webp',
  'mat_2-winston_face.jpg': 'winston/winston-face-art.webp',
  [body]: 'winston/maslinasta-bluza-3-art.webp',
  'mat_5-winston_hair.jpg': 'winston/winston-hair-art.webp',
}
/** He is shown in his pixel art, sharp and in the colours of its pictures, untinted by the materials (owner). */
export const dressPixelArt = untintedPixelDress(pixelArtMaps)

// the hiker's own pictures of what every look of his draws in other pictures, not loaded
const covered = ['winston_body.webp', 'winston_backpack.webp']

// he has no look but his pixel art: his recoloured clothes are gone (owner, 2026-12-20)
const hiker = holding(figure('winston', 1.8, {}, { missingPictures: covered }), [
  [mp40, { along: .155, up: .024, pitch: 1 * degree, yaw: -4 * degree }],
])

/** `figure` dressed in his pixel art, without loading the pictures of his own that it covers: his face and hair too. */
function inPixelArt(figure) {
  const { model } = figure.description
  const pixelArt = { ...model, missingPictures: [...covered, 'winston_face.webp', 'winston_hair.webp'] }
  return { ...figure, models: figure.models.map(each => each === model ? pixelArt : each),
    description: { ...figure.description, model: pixelArt, dress: dressPixelArt } }
}

const seat = { look: 'pop-vlado', shift: { size: .82, forward: .032, aside: .002 } }

const packMaterial = /backpack/
/** His default body without its optional pack, also used by the first-person arms. */
export function dressBody(mesh) {
  takeOffPiece(mesh, packMaterial)
  dressPixelArt(mesh)
}
/** His pack, part of the hiker's own mesh, taken off it and offered as an accessory (owner, 2026-12-20). */
export const ownPack = ownPiece('ranac', 'Ranac', packMaterial)

/**
 * `figure` without his pack (owner, 2026-12-20), which it offers as an accessory: its dress takes the pack off the
 * mesh, before the clothes, which rename the materials the pack is found by.
 */
const withoutPack = figure => ({ ...figure, accessories: [...figure.accessories ?? [], ownPack],
  description: { ...figure.description, dress: dressBody } })

/**
 * Pop Vlado, after Vlado Zečević, the Orthodox priest who joined the Partisans in 1941
 * (https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87), bearded, on a hiker
 * rigged in Mixamo: his hoodie an olive army blouse with its sleeves rolled up, his jeans wide brown wool trousers, the
 * mat on his pack an army blanket, and his cross above the star on the existing partisan cap over his hair; the games
 * show him in his pixel art.
 */
export const popVlado = capped(withoutPack(inPixelArt(hiker)), seat)

/**
 * His forearms and hands, all a first-person view shows of him: his model loads none of its pictures, and the dress
 * gives only his sleeves theirs.
 */
export const firstPersonArms = {
  model: { ...popVlado.description.model, missingPictures: [...covered, 'winston_face.webp', 'winston_hair.webp',
    'winston_hairalpha.webp', 'winston_teeth.webp', 'winston_eyes.webp'] },
  dress: untintedPixelDress({ [body]: pixelArtMaps[body] }),
}
