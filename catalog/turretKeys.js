import { gunSpeed, liftOf, setLift, setTurn, turretSpeed } from '/core3d/actor/derived/turretAim.js'
import Input from '/core/io/Input.js'
import * as partNames from '/core3d/assets/partNames.js'

/** The turrets of `model`, each with its gun, if it has one: nodes `turret`, `turret-2`, ..., and `gun`, `gun-2`, ... under them. */
export function turretsOf(model) {
  const turrets = []
  model.traverse(part => {
    if (partNames.isTurret(part.name)) turrets.push([part, part.getObjectByName(partNames.gunOfTurret(part.name))])
  })
  return turrets
}

/** The same traversal and elevation for every catalogue tank, within each model's authored limits. */
export function aimTurrets(turrets, way, lift, dt) {
  turrets.forEach(([turret, gun]) => {
    setTurn(turret, turret.rotation.y + way * turretSpeed * dt)
    if (gun) setLift(gun, liftOf(gun) + lift * gunSpeed * dt)
  })
}

/**
 * The left and right arrows, on the keyboard and on the screen, as the standard controls show them (owner), and the
 * strafe keys, Q and E, turn all `turrets` of a model left and right while held (owner); the up and down arrows raise
 * and lower their guns, between the degrees of each model's `traverse` and `elevation`. `turrets` are pairs of a turret and its gun,
 * the gun absent if it has none.
 */
export default function turretKeys(turrets) {
  const input = new Input({ useJoystick: true })
  return {
    update(dt) {
      const way = Number(input.left || input.strafeLeft) - Number(input.right || input.strafeRight)
      const lift = Number(input.up) - Number(input.down)
      aimTurrets(turrets, way, lift, dt)
    },
    end: () => input.end(),
  }
}
