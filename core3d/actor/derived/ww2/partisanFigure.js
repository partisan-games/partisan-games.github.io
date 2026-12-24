import armedWith, { playing, withGrenades } from '/core3d/actor/characters/armedWith.js'
import { rifle } from '/core3d/actor/weaponModels.js'
import { description as resistance } from './ResistanceFighter.js'
import { models as capModels, wearPartisanCap } from './PartisanCap.js'
import { beltGrenades } from './BeltGrenade.js'
import { packOn } from './CapturedPack.js'
import { accessory, wearAccessory } from '/core3d/actor/characters/accessories.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { motionHips } from '/core3d/loaders.js'

/**
 * A partisan on a model rigged in Mixamo, in `folder` of the soldiers' models, `size` metres tall. The clothes are the
 * model's own, recoloured on its texture; a look names, for each recoloured
 * material, its texture; `shape` adds to its model. The figure is dressed in its first look, as a game shows it, the
 * catalogue's default.
 */
export const figure = (folder, size, looks, shape = {}) => {
  const model = { ...resistance.model, file: `${folder}/model.fbx`, size, motionHips, ...shape }
  const outfits = Object.fromEntries(Object.entries(looks).map(([id, { name, materials }]) => [id, {
    name, outfit: Object.fromEntries(Object.entries(materials).map(([material, file]) => [material, `${folder}/${file}`])),
  }]))
  const [first] = Object.values(outfits)
  // her own legs stand in the clips, as his do not
  const description = { ...resistance, raise: 0, clipRaise: {}, model, twoHandedWeapon: rifle, dress: mesh => dressFighter(mesh, first.outfit) }
  return { models: [model, rifle], description, looks: outfits }
}

/** `figure` playing `clips`, clips by the states they play in, instead of its own. */
export const playingAs = (figure, clips) => {
  const description = playing(figure.description, clips)
  return { ...figure, models: figure.models.map(each => each === figure.description.model ? description.model : each),
    description }
}

// the turns of a gun in the hands are set in degrees, as the catalogue shows them
export const degree = Math.PI / 180

/**
 * `figure` holding each gun of `shifts`, pairs of a gun of `weaponModels` and its shift, moved in the hands so, as
 * `TwoHandedGrip.shift` takes it, as the owner set it in the catalogue (owner, 2026-12-02): its own gun, and those the
 * catalogue gives it (`heldGuns`).
 */
export const holding = (figure, shifts) => {
  const heldGuns = shifts.map(([gun, shift]) => ({ ...gun, hold: { ...gun.hold, shift } }))
  const held = gun => heldGuns.find(({ file }) => file === gun.file) ?? gun
  return { ...figure, models: figure.models.map(held),
    description: { ...figure.description, twoHandedWeapon: held(figure.description.twoHandedWeapon), heldGuns } }
}

/** `figure` carrying `gun` of `weaponModels`, as it is held, standing, moving and firing as it is carried (`armedWith`). */
export const carrying = (figure, gun) => {
  const held = figure.description.heldGuns?.find(({ file }) => file === gun.file) ?? gun
  const description = armedWith(figure.description, held)
  return { ...figure, models: [...figure.models.map(each => each === figure.description.model ? description.model : each), held],
    description }
}

// each figure in each of its looks once, so every game that asks for it shares its pictures
const inLooks = new WeakMap()

/** `figure` in its look `id`, the clothes of that look over its first ones, with all else it wears as it is. */
export function inFigureLook(figure, look) {
  if (!inLooks.has(figure)) inLooks.set(figure, new Map())
  const looks = inLooks.get(figure)
  if (!looks.has(look))
    looks.set(look, { ...figure, description: { ...figure.description, dress(mesh, textures) {
      figure.description.dress?.(mesh, textures)
      dressFighter(mesh, look.outfit, textures, look.hatColor)
      look.dress?.(mesh, textures)
    } } })
  return looks.get(look)
}

export const inLook = (figure, id) => inFigureLook(figure, figure.looks[id])

/** `figure` dressed as it is, and then also wearing `worn`, an accessory, among its `accessories`. */
export const wearing = (figure, worn) => ({
  ...figure, models: [...figure.models, ...worn.models], accessories: [...figure.accessories ?? [], worn],
  description: { ...figure.description, dress(mesh) {
    figure.description.dress?.(mesh)
    wearAccessory(mesh, worn)
  } },
})

/**
 * `figure` in Koča's partisan cap, set on the hair by `seat`, as `wearPartisanCap` takes it, which the catalogue starts
 * its tuning from (owner, 2026-12-02).
 */
export const capped = (figure, seat = {}) => ({
  ...wearing(figure, accessory('kapa', 'Kapa', capModels, mesh => wearPartisanCap(mesh, seat))), capSeat: seat })

/**
 * `figure` with `grenades` on the belt, as `beltGrenades` takes them, each woman's set apart from the others' (owner,
 * 2026-12-02), thrown as the first of them is thrown.
 */
export const armed = (figure, grenades) => {
  const hung = beltGrenades(grenades).reduce(wearing, figure)
  const description = withGrenades(hung.description, grenades[0][0])
  return { ...hung, models: hung.models.map(each => each === hung.description.model ? description.model : each), description,
    grenades }
}

/** `figure` with the SS gunner's pack on the back, moved on it by `seat`, as `tunePack` takes it (owner, 2026-12-02). */
export const packed = (figure, seat = {}) => ({
  ...wearing(figure, packOn(seat)), packSeat: seat })
