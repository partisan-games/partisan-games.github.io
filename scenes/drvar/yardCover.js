import { aimError } from '/core/gameplay/Firearm.js'

/** Behind the yard wall a man crouches to about 1.02 m, walks at a bit over half his pace and goes down or up fast. */
export const yardCrouch = { height: .57, speed: .55, pace: 4.4 }

/** Where a man who can crouch sees from once up, crouched or not. */
export const standingEye = body => ({ x: body.x, y: body.feet + body.standingHeight * body.strikeHeight, z: body.z })

/** A defender pops up for a shot or a short burst, then crouches at his post between shots and to reload. */
export class YardDefender {
  constructor(body, { enemies, gun, sees, random = Math.random }) {
    Object.assign(this, { body, enemies, gun, sees, random })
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
    const eye = standingEye(body)
    if (this.target && !this.canShoot(this.target, eye)) this.target = null
    if (!this.target && this.wait === 0 && this.rounds > 0 && !body.swing && !body.hurt) {
      const visible = this.enemies.filter(enemy => this.canShoot(enemy, eye))
      this.target = visible[Math.floor(this.random() * visible.length)] ?? null
      this.burst = gun.automatic ? 4 : 1
      if (!this.target) this.wait = .16
    }
    const raised = Boolean((this.target || body.swing) && !body.hurt)
    body.crouched = !raised
    if (!body.heightSettled || !raised || !this.target || body.swing || this.shotWait > 0) return

    const { x, y, z } = this.target
    const dx = x - eye.x, dy = y - eye.y, dz = z - eye.z
    const error = aimError(Math.hypot(dx, dy, dz))
    const spread = () => (this.random() - .5) * 2 * error
    body.yaw = Math.atan2(-dz, dx) + spread()
    body.pitch = Math.atan2(dy, Math.hypot(dx, dz)) + spread()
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
