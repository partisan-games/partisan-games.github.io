import { accessory } from '/core3d/actor/characters/accessories.js'
import { models as capModels, wearPartisanCap } from './PartisanCap.js'
import { packOn } from './CapturedPack.js'
import { beltGrenades } from './BeltGrenade.js'
import { models as holsterModels, wearHolster } from './PistolHolster.js'

/** Koča's two spoon grenades, on his belt at either side of his buckle (owner, 2026-12-03), as any partisan wears them. */
export const spoonGrenadePlaces = [['spoon', { around: .66, above: 0, away: -.008 }],
  ['spoon', { around: -.82, above: -.01, away: -.01 }]]
export const spoonGrenades = beltGrenades(spoonGrenadePlaces)

/** Koča's pistol holster at the right front of the belt, as Mira wears it (owner, 2026-12-02). */
export const holster = accessory('futrola', 'Futrola', holsterModels, mesh => wearHolster(mesh, { around: -.7 }))

/**
 * What any partisan can wear over his clothes, of what the partisans wear (owner, 2026-12-06): Koča's cap, the SS
 * gunner's pack as a spoil, Koča's spoon grenades and his holster, each sat by the figure's bones.
 */
export const partisanAccessories = [accessory('kapa', 'Kapa', capModels, mesh => wearPartisanCap(mesh)), packOn(),
  ...spoonGrenades, holster]

/** The partisan accessories, a figure's `own` of the same id, sat its own way, in place of each. */
export const withOwnAccessories = (own = []) =>
  partisanAccessories.map(each => own.find(({ id }) => id === each.id) ?? each)
