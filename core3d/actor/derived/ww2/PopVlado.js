import { mp40 } from '/core3d/actor/weaponModels.js'
import { capped, degree, figure, holding } from './partisanFigure.js'
import untintedPixelDress from '/core3d/actor/characters/untintedPixelDress.js'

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

const hiker = holding(figure('winston', 1.8, {
  'maslinasta-bluza': { name: 'Maslinasta bluza i braon pantalone',
    materials: { [body]: 'maslinasta-bluza-3.jpg', [pack]: 'maslinasta-bluza-0.jpg' } },
}), [
  [mp40, { along: .155, up: .024, pitch: 1 * degree, yaw: -4 * degree }],
])

const seat = { look: 'pop-vlado', shift: { size: .82, forward: .032, aside: .002 } }

/**
 * Pop Vlado, after Vlado Zečević, the Orthodox priest who joined the Partisans in 1941
 * (https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87), bearded, with a pack on his back, on a hiker
 * rigged in Mixamo: his hoodie an olive army blouse with its sleeves rolled up, his jeans wide brown wool trousers, the
 * mat on his pack an army blanket, and his cross above the star on the existing partisan cap over his hair; the games
 * show him in his pixel art.
 */
export const popVlado = capped({ ...hiker, description: { ...hiker.description, dress: dressPixelArt } }, seat)

/** Pop Vlado in the hiker's own clothes recoloured, for the catalogue to show beside his pixel art. */
export const popVladoRecoloured = capped(hiker, seat)
