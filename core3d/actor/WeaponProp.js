import { Box3, Group, Matrix4, Quaternion, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * A gun of `weaponModels` on its own, as a game loads it, upright on the ground, its muzzle to the right: `length`
 * metres long along its barrel, its `hold.length` if it has one, or as loaded. A two-handed gun's barrel is its +z and
 * its top +y; a pistol's barrel is its own `barrel` axis, and its top is towards its muzzle `tip`, which is above its
 * grip.
 */
export default class WeaponProp {
  constructor(model, length = model.hold?.length) {
    const gun = loadedModel(model).clone()
    const bounds = new Box3().setFromObject(gun)
    const size = bounds.getSize(new Vector3())
    const barrel = new Vector3().fromArray(model.barrel ?? [0, 0, 1])
    const top = model.barrel
      ? new Vector3().fromArray(model.tip).subScalar(.5).multiply(size).projectOnPlane(barrel).normalize()
      : new Vector3(0, 1, 0)
    if (length) gun.scale.multiplyScalar(length / Math.abs(size.dot(barrel)))
    // its barrel to the right, its top up, its side to the view
    const own = new Matrix4().makeBasis(barrel, top, new Vector3().crossVectors(barrel, top))
    gun.quaternion.premultiply(new Quaternion().setFromRotationMatrix(own.invert()))
    this.mesh = new Group().add(gun)
    this.mesh.position.y = -new Box3().setFromObject(gun).min.y
  }
}
