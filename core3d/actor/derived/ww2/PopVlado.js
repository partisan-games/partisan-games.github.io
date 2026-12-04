import { capped, figure } from './partisanFigure.js'

// the materials whose textures carry his clothes and the blanket on his pack
const body = 'mat_3-winston_body.jpg'
const pack = 'mat_0-winston_backpack.jpg'

/**
 * Pop Vlado, after Vlado Zečević, the Orthodox priest who joined the Partisans in 1941
 * (https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87), bearded, with a pack on his back, on a hiker
 * rigged in Mixamo: his hoodie an olive army blouse with its sleeves rolled up, his jeans wide brown wool trousers, the
 * mat on his pack an army blanket, and his cross above the star on the existing partisan cap over his hair.
 */
export const popVlado = capped(figure('winston', 1.8, {
  'maslinasta-bluza': { name: 'Maslinasta bluza i braon pantalone',
    materials: { [body]: 'maslinasta-bluza-3.jpg', [pack]: 'maslinasta-bluza-0.jpg' } },
}), { look: 'pop-vlado', shift: { size: .82, forward: .032, aside: .002 }, tuckHair: true })
