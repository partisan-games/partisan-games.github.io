import { tank as tankKind } from '../bodies/vehicles/Tank.js'

/** The least time between a gunner's shots, in seconds, and how near the barrel he lays it before he fires, in radians; guesses, not measured on players. */
const laying = 1.2, onTarget = .01
/** How long he takes to see a bomb falling, in seconds, and how far clear of its burst he drives, in metres; guesses. */
const seesBomb = .3, clear = 3
/** How near a vehicle on the road he lets come before he backs away from it, in metres, between their bodies; a guess. */
const standoff = 10
/** Where along his ground he keeps the tank when nothing drives him off it, as a share from its back; a guess. */
const keepAt = .35

/**
 * A side-view `tank` driven as a player would, by the computer or a difficulty bot. Its enemies are the `hostiles()`,
 * each `{ body, sort, controllers }`: a plane's `sort` is `plane`, a vehicle's on the road `ground`, and an armed one has
 * controllers; `inView(body)` tells whether one is in the view. He keeps it marching and fires at the enemy on the ground in view, the armed ones first and the nearest of them, at the
 * planes only when none is on the ground. He raises and lowers the barrel as the keys do,
 * to where a tapped shot meets the target as both move, and fires once it is there, at most once in `laying` seconds.
 * A bomb he has seen falling for `seesBomb` seconds that would burst within `bombBurst` metres of him he drives away
 * from, to `clear` of it,
 * and he backs away from a vehicle on the road that comes within `standoff` of him, so as not to ram it; otherwise he
 * keeps the tank at `keepAt` of its ground, with room to drive either way.
 */
export default class TankGunner {
  constructor(tank, { hostiles, inView, bombBurst }) {
    Object.assign(this, { tank, hostiles, inView, bombBurst })
    this.wait = laying
  }

  target() {
    const { tank } = this
    const seen = this.hostiles().filter(({ body }) => body.alive && this.inView(body) && body.x > tank.x)
    const byDistance = (a, b) => a.body.x - b.body.x
    const ground = seen.filter(({ sort }) => sort !== 'plane').sort(byDistance)
    // an armed one has a controller that fires at the tank
    const armed = ground.filter(({ controllers }) => controllers.length)
    return (armed[0] ?? ground[0] ?? seen.sort(byDistance)[0])?.body
  }

  /** The barrel's elevation at which a shot at the tank's charge meets `target`, as near as the barrel can lay it. */
  elevationFor(target) {
    const { tank } = this, speed = tank.force, pull = tank.gravity * tankKind.shellFall
    let best = 0, miss = Infinity
    for (let elevation = 0; elevation <= tankKind.highestBarrel; elevation += .002) {
      const { x, y } = muzzleAt(tank, elevation)
      const closing = Math.cos(elevation) * speed + tank.vx - (target.vx ?? 0)
      const time = (target.x - x) / closing
      if (time <= 0) continue
      const off = Math.abs(y + Math.sin(elevation) * speed * time - pull * time ** 2 / 2 - target.y)
      if (off < miss) [best, miss] = [elevation, off]
    }
    return best
  }

  /** The way he drives from a bomb falling on him, or 0 when none is. */
  dodge() {
    const { tank } = this
    const bombs = this.hostiles().filter(({ sort }) => sort === 'plane')
      .flatMap(({ body }) => body.bombBay ?? [body.bomb]).filter(bomb => bomb?.active && bomb.stateTime >= seesBomb)
    for (const bomb of bombs) {
      const time = (bomb.vy + Math.sqrt(bomb.vy ** 2 + 2 * bomb.pull * Math.max(0, bomb.y))) / bomb.pull
      const lands = bomb.x + bomb.vx * time, off = lands - (tank.x + tank.vx * time)
      if (Math.abs(off) > tank.size.length / 2 + this.bombBurst + clear) continue
      // away from it if there is room that way; past it, toward it, only if it falls behind him
      const away = off > 0 ? -tank.forward : tank.forward
      const room = away > 0 ? tank.bounds.max - tank.x : tank.x - tank.bounds.min
      return room > tank.size.length || away === tank.forward ? away : 0
    }
    return 0
  }

  /** Whether a living vehicle on the road ahead has come within `standoff` of the tank. */
  crowded() {
    const { tank } = this
    return this.hostiles().some(({ sort, body }) => sort === 'ground' && body.alive && body.x > tank.x
      && body.x - body.size.length / 2 - (tank.x + tank.size.length / 2) < standoff)
  }

  update(dt) {
    const { tank } = this
    const target = this.target()
    this.wait -= dt
    const { min, max } = tank.bounds, home = min + (max - min) * keepAt
    const away = this.dodge() || (this.crowded() ? -tank.forward : 0) || Math.sign(home - tank.x) * (Math.abs(home - tank.x) > tank.size.length ? 1 : 0)
    if (away && !tank.dead) tank.drive(away, dt, 1)
    if (tank.dead || !target) return
    const wanted = this.elevationFor(target)
    if (tank.elevation < wanted - onTarget) tank.raiseBarrel(dt)
    else if (tank.elevation > wanted + onTarget) tank.lowerBarrel(dt)
    else if (this.wait <= 0 && tank.launch()) this.wait = laying
  }
}

/** The mouth of the tank's barrel at `elevation`, its turret to the front. */
function muzzleAt(tank, elevation) {
  const pivot = tank.barrelPivot, { length } = tank.kind.barrel
  return { x: pivot.x + tank.forward * Math.cos(elevation) * length, y: pivot.y + Math.sin(elevation) * length }
}
