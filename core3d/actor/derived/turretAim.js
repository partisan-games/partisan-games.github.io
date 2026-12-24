import { MathUtils, Vector3 } from 'three'
import * as partNames from '/core3d/assets/partNames.js'

/** How far a turret turns in a second, in radians: a full turn in about 20 s, as a hand-cranked one (owner). */
export const turretSpeed = .3

/** How far a gun rises or sinks in a second, in radians. */
export const gunSpeed = .2

const { clamp, degToRad } = MathUtils
const local = new Vector3()
const pivot = new Vector3()

/** Which way along z the barrel of `gun` points in its model, +1 or -1, as its `muzzle` stands; -1 where there is none. */
const facing = gun => (gun.getObjectByName(partNames.muzzle)?.position.z ?? -1) > 0 ? 1 : -1

/** How far `gun` may rise above or sink below level, in radians, from the degrees in its `elevation`; none if it has none. */
const limitsOf = gun => (gun.userData.elevation ?? [0, 0]).map(degToRad)

const rests = new WeakMap()

/** The yaw `turret` has in its model, from which its `traverse` is measured: the one it has when first turned. */
function restOf(turret) {
  if (!rests.has(turret)) rests.set(turret, turret.rotation.y)
  return rests.get(turret)
}

/**
 * Gives `turret` its yaw as its first angle, so `rotation.y` turns it about its upright axis: a turret its model turns
 * half round, as the Ostwind at the back of the armoured wagon, comes as a half turn about x and z, about which a
 * change of `rotation.y` would turn it the wrong way.
 */
function upright(turret) {
  if (turret && turret.rotation.order !== 'YXZ') turret.rotation.reorder('YXZ')
}

/**
 * Turns `turret` to `yaw` radians about its upright axis, or as near as its `traverse` lets it: the degrees it may turn
 * from where it stands in its model, least and most, as a casemate's gun mount; one without it turns all round.
 */
export function setTurn(turret, yaw) {
  upright(turret)
  const arc = turret.userData.traverse
  const rest = arc ? restOf(turret) : 0
  turret.rotation.y = arc ? rest + clamp(yaw - rest, ...arc.map(degToRad)) : yaw
}

/** How far the barrel of `gun` stands above level, in radians. */
export const liftOf = gun => -facing(gun) * gun.rotation.x

/** Raises the barrel of `gun` to `lift` radians above level, or as near as its `elevation` lets it. */
export function setLift(gun, lift) {
  gun.rotation.x = -facing(gun) * clamp(lift, ...limitsOf(gun))
}

/**
 * Turns `turret` the way `way` (1 left, -1 right) and raises its `gun`, if it has one, the way `lift` (1 up, -1 down)
 * for `dt` seconds at their speeds, within the model's `traverse` and `elevation`, as held keys do.
 */
export function traverse(turret, gun, way, lift, dt) {
  // Read yaw in the same Euler order that setTurn writes, including on the first idle frame.
  upright(turret)
  setTurn(turret, turret.rotation.y + way * turretSpeed * dt)
  if (gun) setLift(gun, liftOf(gun) + lift * gunSpeed * dt)
}

/**
 * Turns `turret` of a model, and raises its `gun`, a child of the turret, toward a point of the world. The turret turns
 * about its upright axis at `turn` radians a second, `turretSpeed` unless a game gives a gun's own, within the `traverse` of its extras, and the gun rises at
 * `rise`, `gunSpeed` unless given, within the `elevation` of its extras, so the barrel follows a point that moves, and the
 * muzzle node, a child of the gun, goes where the shots leave from. The defaults are shared by every game (owner).
 */
export default function turretAim(turret, gun, { turn = turretSpeed, rise = gunSpeed } = {}) {
  upright(turret)
  /** How far the turret still has to turn to face `point`, in radians, the short way round. */
  function turnTo(point) {
    const hull = turret.parent
    hull.updateWorldMatrix(true, false)
    const way = facing(gun)
    local.copy(point)
    hull.worldToLocal(local).sub(turret.position)
    const wanted = Math.atan2(way * local.x, way * local.z)
    return MathUtils.euclideanModulo(wanted - turret.rotation.y + Math.PI, Math.PI * 2) - Math.PI
  }

  /** How far the gun still has to rise to lie on `point`, in radians, as far as its elevation lets it; from where the turret stands now. */
  function liftTo(point) {
    const hull = turret.parent
    turret.updateWorldMatrix(true, false)
    pivot.copy(gun.position)
    turret.localToWorld(pivot)
    hull.worldToLocal(pivot)
    local.copy(point)
    hull.worldToLocal(local).sub(pivot)
    const lift = Math.atan2(local.y, Math.hypot(local.x, local.z))
    return clamp(lift, ...limitsOf(gun)) - liftOf(gun)
  }

  return {
    /** Turns and raises toward `point`, in world coordinates, for `dt` seconds. */
    aimAt(point, dt) {
      const reach = turn * dt
      setTurn(turret, turret.rotation.y + clamp(turnTo(point), -reach, reach))
      // the gun lifts toward the point from its own pivot, which the turret has just carried round
      this.liftAt(point, dt)
    },

    /** Only raises the gun toward `point` for `dt` seconds, the turret left where something else turns it. */
    liftAt(point, dt) {
      const step = rise * dt
      setLift(gun, liftOf(gun) + clamp(liftTo(point), -step, step))
    },

    /** How far the turret and gun still are from lying on `point`, in radians: `turn` about the upright axis and `lift`. */
    offBy(point) {
      return { turn: turnTo(point), lift: liftTo(point) }
    },
  }
}
