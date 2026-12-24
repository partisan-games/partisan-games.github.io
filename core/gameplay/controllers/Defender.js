import { aimAt, swingTo } from '../Firearm.js'

/** Where a man who can crouch sees from once up, crouched or not. */
export const standingEye = body => ({ x: body.x, y: body.feet + body.standingHeight * body.strikeHeight, z: body.z })

/**
 * A defender crouched behind cover fires a shot or a short burst at one of the `enemies` he `sees` within his `gun`'s
 * reach, and waits between shots and to reload. Behind a cover too high to fire over, as a wall, he `rises` for each
 * shot and crouches again; over a low one, as a wagon's side, he stays down. His body is one that can crouch, without
 * a gun of its own: the gun's rounds, rate and reloads are his.
 */
export default class Defender {
  constructor(body, { enemies, gun, sees, rises = true, random = Math.random }) {
    Object.assign(this, { body, enemies, gun, sees, rises, random })
    this.rounds = gun.magazine
    this.wait = .45 + random()
    this.shotWait = 0
    this.reload = 0
    this.target = null
    body.crouched = true
    // he waits at his post already down
    body.followPosture(Infinity)
  }

  canShoot(target, eye) {
    const { gun } = this
    return target?.alive && target.exposed !== false
      && Math.hypot(target.x - eye.x, target.y - eye.y, target.z - eye.z) < gun.reach
      && this.sees(eye, target)
  }

  update(dt) {
    const { body, gun } = this
    if (body.dead) return
    this.wait = Math.max(0, this.wait - dt)
    this.shotWait = Math.max(0, this.shotWait - dt)
    if (this.reload > 0) {
      this.reload = Math.max(0, this.reload - dt)
      if (this.reload === 0) this.rounds = gun.magazine
      body.crouched = true
      return
    }
    if (this.rounds === 0 && !body.swing) {
      this.reload = gun.reload
      this.target = null
      body.crouched = true
      return
    }
    const eye = this.rises ? standingEye(body) : body.eye
    if (this.target && !this.canShoot(this.target, eye)) this.target = null
    if (!this.target && this.wait === 0 && this.rounds > 0 && !body.swing && !body.hurt) {
      const visible = this.enemies.filter(enemy => this.canShoot(enemy, eye))
      this.target = visible[Math.floor(this.random() * visible.length)] ?? null
      this.burst = gun.automatic ? 4 : 1
      if (!this.target) this.wait = .16
    }
    const firing = Boolean((this.target || body.swing) && !body.hurt)
    body.crouched = !(this.rises && firing)
    if (!body.heightSettled || !firing || !this.target || body.swing || this.shotWait > 0 || !swingTo(body, eye, this.target, dt)) return

    aimAt(body, eye, this.target, this.random)
    body.attack()
    if (!body.swing) return
    this.rounds--
    this.shotWait = gun.repeat
    if (--this.burst === 0 || this.rounds === 0) {
      this.target = null
      this.wait = 1 + this.random() * 1.4
    }
  }
}
