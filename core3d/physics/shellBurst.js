import * as THREE from 'three'
import { Ammo } from './index.js'

const point = new THREE.Vector3(), away = new THREE.Vector3()

/**
 * A shell's burst at `at`: it takes up to `damage` off the living ones of `targets` within `radius` metres, less the
 * farther off, and throws the loose solids of the physics `world` within it, but `spared`, away at up to `throw` metres
 * a second. `struck`, the target it burst on, takes all of it; an `armored` one, as a tank, takes none unless struck, as
 * the splinters of a shell do not go through armour.
 */
export default function shellBurst(at, { targets, world = null, spared = null, struck = null, radius, damage, throw: thrown = 0 }) {
  for (const target of targets) {
    if (!target.alive || target.armored && target !== struck) continue
    const distance = target === struck ? 0 : point.set(target.x, target.y, target.z).distanceTo(at)
    if (distance < radius) target.takeHit(damage * (1 - distance / radius))
  }
  for (const mesh of world?.rigidBodies ?? []) {
    const { body } = mesh.userData
    if (mesh === spared || !body || body.isStaticObject()) continue
    const distance = mesh.getWorldPosition(point).distanceTo(at)
    if (distance >= radius) continue
    const push = away.copy(point).sub(at).setY(Math.max(point.y - at.y, 0) + 1).normalize()
      .multiplyScalar(thrown * (1 - distance / radius))
    const velocity = body.getLinearVelocity()
    const pushed = new Ammo.btVector3(velocity.x() + push.x, velocity.y() + push.y, velocity.z() + push.z)
    body.setLinearVelocity(pushed)
    body.activate()
    Ammo.destroy(pushed)
  }
}
