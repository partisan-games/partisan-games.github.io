import { Vector3 } from 'three'
import { laidWithin } from '/core/gameplay/angles.js'

const from = new Vector3(), to = new Vector3(), way = new Vector3(), toTarget = new Vector3()

/**
 * Whether one of `barrels`, each `{ gun, muzzle }`, parts of a model whose barrel runs from the gun's pivot to its
 * muzzle, points at `point` of the world within `within` radians: a gun fires only once it is laid, so none hits what
 * it does not point at (plan CEV-NISAN).
 */
export default function barrelLaid(barrels, point, within = laidWithin) {
  return barrels.some(({ gun, muzzle }) => {
    gun.getWorldPosition(from)
    muzzle.getWorldPosition(to)
    return way.subVectors(to, from).angleTo(toTarget.subVectors(point, to)) < within
  })
}
