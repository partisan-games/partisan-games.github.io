import { Vector3 } from 'three'
import turretAim from './turretAim.js'

const point = new Vector3()

/**
 * The turret and gun of a vehicle `mesh` that has the parts `turret` and `gun`, turning toward what its `shooter` fires
 * at, the `target` it has now (`x`, `y`, `z`), at the speeds and within the limits of `turretAim`; with no target it
 * stays as it is. Null when the model has no such parts.
 */
export default function aimsAtTarget(mesh, shooter) {
  const turret = mesh.getObjectByName('turret'), gun = turret?.getObjectByName('gun')
  if (!gun) return null
  const aim = turretAim(turret, gun)
  return {
    update(dt) {
      const { target } = shooter
      if (target) aim.aimAt(point.set(target.x, target.y, target.z), dt)
    },
  }
}
