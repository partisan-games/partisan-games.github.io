import * as THREE from 'three'
import Cooldown from '/core/gameplay/Cooldown.js'
import { hits } from '/core/gameplay/durability.js'
import FlyingShell, { fixed, speedFor } from './FlyingShell.js'
import shellBurst from './shellBurst.js'

/**
 * A tank's gun, a 37 mm as on the Renault and Hotchkiss of 1941: holding the trigger charges the range, and releasing
 * it fires if the gun has reloaded. Its shell leaves the barrel as fast as it takes to come down on the ground at the
 * charged range, at most `muzzleSpeed` metres a second, and bursts on the first thing it meets on the way, or on the
 * ground there; the burst takes up to `damage` off everyone within `radius` metres, less the farther off, and throws
 * loose things within it away at up to `throw` metres a second.
 */
export const tankGun = { reload: 1.5, range: [20, 120], charge: 50, radius: 4, damage: hits.shell37.damage, throw: 12,
  muzzleSpeed: 400 }

const point = new THREE.Vector3(), away = new THREE.Vector3()

/**
 * The gun of `tank`, a physics vehicle with `mesh`, `height`, `depth` and `input`, in its physics `world`: it fires
 * the way the tank's gun points (`gunWay`), or along its nose, when `input.attack` is released, at the living ones of
 * `targets`, bodies with `x`, `y`, `z` and `takeHit`, and at whatever stands in the world; a target may have a `mesh`
 * among the world's solids, its body, and a shell that strikes it hits that target. `groundAt(x, z)`, where the world
 * gives it, is the ground's height the charged range is laid on, so a tree or a wreck under the end of its range does
 * not lift it; without it the shell is laid on the first solid below. `clock` is the game clock. Views read `shell`,
 * `shotsFired`, `blasts`, `lastShot`, `lastBlast` and `lastScar`, where the last shell struck something fixed, as a
 * wall: a ray intersection, or null. The barrel stays as it is: the charge only carries the shell farther (owner,
 * 2026-11-29).
 */
export default class TankGun {
  constructor({ tank, world, targets = [], clock, groundAt = null }) {
    Object.assign(this, { tank, world, targets, groundAt })
    this.reload = new Cooldown({ seconds: tankGun.reload, clock })
    this.raycaster = new THREE.Raycaster()
    this.shell = new FlyingShell({ solids: () => this.world.rigidBodies, ignored: [tank.mesh] })
    this.shotsFired = 0
    this.blasts = 0
    this.lastBlast = new THREE.Vector3()
    this.lastScar = null
    this.lastShot = null
    this.held = false
    this.power = tankGun.range[0]
  }

  /** Where the shell leaves the barrel, and the way it flies. */
  get line() {
    const { mesh, height, depth } = this.tank
    mesh.updateMatrixWorld()
    const muzzle = this.tank.muzzle ?? mesh.localToWorld(new THREE.Vector3(0, height * .25, depth * .5))
    // a tank whose turret turns fires the way its gun points
    return { muzzle, way: this.tank.gunWay ?? mesh.getWorldDirection(new THREE.Vector3()) }
  }

  /** The ground `range` metres along `barrel` from `muzzle`, as the charged range lays the shell; `solids` are what the world has but the tank. */
  groundPoint(range, muzzle, barrel, solids = this.world.rigidBodies.filter(mesh => mesh !== this.tank.mesh)) {
    const end = barrel.clone().multiplyScalar(range).add(muzzle)
    if (this.groundAt) end.y = this.groundAt(end.x, end.z)
    else {
      // the physics moves the meshes after the last frame was drawn
      for (const mesh of solids) mesh.updateMatrixWorld()
      this.raycaster.set(point.copy(end).setY(end.y + 50), away.set(0, -1, 0))
      this.raycaster.far = Infinity
      const [below] = this.raycaster.intersectObjects(solids, true)
      if (below) end.copy(below.point)
    }
    return end
  }

  /** How much of its range the held trigger has charged, from 0 to 1, as the player's power bar shows it. */
  get powerShare() {
    const [min, max] = tankGun.range
    return (this.power - min) / (max - min)
  }

  /** The point the barrel is laid on at the charged `range`, which a view turns the turret and gun toward. */
  aimPoint(range = this.power) {
    const { muzzle, way } = this.line
    return this.groundPoint(range, muzzle, way)
  }

  /**
   * Fires as far as `range` metres if it has reloaded and its last shell has come down: the shell leaves along the
   * barrel as fast as it takes to come down on the ground laid at that range, so a weak charge strikes the low things
   * near on the way, as sandbags, and a full one flies over them (owner, 2026-11-28). Returns whether it fired.
   */
  fire(range = tankGun.range[1]) {
    if (!this.reload.ready || this.shell.flying) return false
    const { muzzle, way } = this.line
    const end = this.groundPoint(range, muzzle, way)
    const speed = speedFor(Math.hypot(end.x - muzzle.x, end.z - muzzle.z), muzzle.y - end.y, way, { most: tankGun.muzzleSpeed })
    Object.assign(this.shell, { targets: this.targets, groundAt: this.groundAt })
    this.shell.launch(muzzle, way.clone().multiplyScalar(speed))
    this.lastShot = { from: muzzle, way, age: 0 }
    this.shotsFired++
    this.reload.start()
    return true
  }

  /** The shell bursts at `at`, on `struck` if it met a target: it hurts everyone near and throws loose things away from it. */
  burst(at, struck = null) {
    shellBurst(at, { targets: this.targets, world: this.world, spared: this.tank.mesh, struck, radius: tankGun.radius,
      damage: tankGun.damage, throw: tankGun.throw })
    this.lastBlast.copy(at)
    this.blasts++
  }

  /** Hold the trigger to charge the shot and release it to fire. */
  update(dt = 0) {
    if (this.lastShot) this.lastShot.age += dt
    const burst = this.shell.update(dt)
    if (burst) {
      // a shell that strikes a fixed thing scars it
      this.lastScar = !burst.struck && burst.impact && fixed(burst.impact.object) ? burst.impact : null
      this.burst(burst.at, burst.struck)
    }
    const held = Boolean(this.tank.input.attack)
    const [min, max] = tankGun.range
    if (held) this.power = Math.min(max, this.power + tankGun.charge * dt)
    else if (this.held) {
      this.fire(this.power)
      this.power = min
    }
    this.held = held
  }

  end() {}
}
