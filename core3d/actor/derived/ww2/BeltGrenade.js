import { Box3, Group, Matrix4, Quaternion, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import { bonePoints, faceOf, wear } from './wornGear.js'
import { accessory } from '/core3d/actor/characters/accessories.js'

const hips = 'mixamorigHips'
// how wide her belt is, in metres
const belt = .04

/** The name of a grenade on a belt, which the catalogue finds to move it. */
export const beltGrenadeName = 'Bomba za kaišem'

/**
 * A hand grenade of `grenadeModels`, `kind`, on the belt of the Mixamo figure `mesh`, moved by her hips: `around`
 * radians from her front towards her left side, or her right below zero, its top `above` metres above her waist and
 * `away` metres farther out from it, as a spoon grenade hangs by its lever and a stick grenade is pushed in by its
 * handle; the grenade hung.
 */
export function hangGrenade(mesh, kind, { around, above, away = 0 }) {
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  mesh.updateMatrixWorld(true)
  const grenade = loadedModel(grenadeModels[kind]).clone()
  const size = new Box3().setFromObject(grenade).getSize(new Vector3())
  const points = bonePoints(skin, hips, { posed: true })
  const waist = new Box3().setFromPoints(points).max.y
  const middle = waist + above - size.y / 2
  const place = name => skin.skeleton.bones.find(bone => bone.name === name).getWorldPosition(new Vector3())
  const face = faceOf(skin)
  const left = place('mixamorigLeftUpLeg').sub(place('mixamorigRightUpLeg')).setY(0).normalize()
  const out = face.clone().multiplyScalar(Math.cos(around)).addScaledVector(left, Math.sin(around))
  // the belt holds it on the outside of her waist, whatever her hip is like below
  const hip = points.filter(({ y }) => Math.abs(y - (waist - belt)) < belt)
    .reduce((most, point) => point.dot(out) > most.dot(out) ? point : most)
  const at = hip.clone().setY(middle).addScaledVector(out, size.z / 2 + away)
  const turned = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), out)
  const hung = new Group().add(grenade)
  hung.name = beltGrenadeName
  hung.userData.hung = { mesh, kind, around, above, away }
  wear(skin, hips, hung, new Matrix4().compose(at, turned, new Vector3(1, 1, 1)))
  return hung
}

/**
 * The accessories of `grenades` on a figure's belt, pairs of a kind of `hangGrenade` and where it hangs: each grenade
 * one of its own, put on, taken off and placed apart from the others (owner, 2026-12-03), knowing its `order` among
 * them, which the catalogue tunes it by.
 */
export const beltGrenades = grenades => grenades.map(([kind, place], order) => ({
  ...accessory(`bomba-${order + 1}`, `Bomba ${order + 1}`, [grenadeModels[kind]], mesh => {
    const grenade = hangGrenade(mesh, kind, place)
    grenade.userData.order = order
    return grenade
  }),
  omitOnHandheld: true,
}))

/**
 * The grenade `hung` by `hangGrenade` hung again `around` radians farther round her waist, `above` metres higher and
 * `away` metres farther out from her waist, as the owner tries it in the catalogue; the grenade now hung, which keeps
 * the first one's `userData`.
 */
export function tuneBeltGrenade(hung, { around = 0, above = 0, away = 0 }) {
  const { mesh, kind, ...place } = hung.userData.hung
  hung.removeFromParent()
  const tuned = hangGrenade(mesh, kind,
    { around: place.around + around, above: place.above + above, away: place.away + away })
  tuned.userData = hung.userData
  return tuned
}
