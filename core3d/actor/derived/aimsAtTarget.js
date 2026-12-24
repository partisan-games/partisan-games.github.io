import { Vector3 } from 'three'
import turretAim from './turretAim.js'
import * as partNames from '/core3d/assets/partNames.js'
import barrelLaid from '/core3d/physics/barrelLaid.js'

const point = new Vector3()

/**
 * The turret and gun of a vehicle `mesh` that has the parts `turret` and `gun`, turning toward what its `shooter` fires
 * at, the `target` it has now (`x`, `y`, `z`), at the speeds and within the limits of `turretAim`; with no target it
 * stays as it is; `laid()` says whether its barrel points at that target, as a gun fires only then, and always so for
 * a gun with no muzzle to tell. Null when the model has no such parts.
 */
export default function aimsAtTarget(mesh, shooter) {
  const turret = mesh.getObjectByName(partNames.turret), gun = turret?.getObjectByName(partNames.gun)
  if (!gun) return null
  const aim = turretAim(turret, gun), muzzle = gun.getObjectByName(partNames.muzzle)
  return {
    laid() {
      const { target } = shooter
      return Boolean(target) && (!muzzle || barrelLaid([{ gun, muzzle }], point.set(target.x, target.y, target.z)))
    },
    update(dt) {
      const { target } = shooter
      if (target) aim.aimAt(point.set(target.x, target.y, target.z), dt)
    },
  }
}
