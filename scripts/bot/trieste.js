/**
 * Trieste Operation played by the difficulty bot (`scripts/bot.js`): the scene's own init, prepare, start and update
 * run on a game clock of 30 frames a second. One player alone takes the tank or the plane, and the computer's own
 * driver or escort pilot, the one that takes the other vehicle, plays his in place of the keys.
 */
import { sized } from './pictures.js'
import { canvas2d } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Trieste from '/scenes/trieste/Main.js'
import TankKeys from '/core/gameplay/controllers/TankKeys.js'
import PlaneKeys from '/core/gameplay/controllers/PlaneKeys.js'
import TankAI from '/core/gameplay/controllers/TankAI.js'
import EscortPilot from '/core/gameplay/controllers/EscortPilot.js'
import { tank as tankKind } from '/core/gameplay/bodies/vehicles/Tank.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost: the road takes three minutes at full pace. */
const limit = 400

/** The least time between a gunner's shots, in seconds, and how near the barrel he lays it before he fires, in radians; guesses, not measured on players. */
const laying = 1.2, onTarget = .01
/** How long he takes to see a bomb falling, in seconds, and how far clear of its burst he drives, in metres; guesses. */
const seesBomb = .3, clear = 3
/** How far beyond a body a bomb's burst reaches, in metres, as the scene has it. */
const bombBurst = 1.76
/** How near a vehicle on the road he lets come before he backs away from it, in metres, between their bodies; a guess. */
const standoff = 10
/** Where along his ground he keeps the tank when nothing drives him off it, as a share from its back; a guess. */
const keepAt = .35

/**
 * A player in the tank who keeps it marching and fires at the enemy on the ground in view, the armed ones first and
 * the nearest of them, at the planes only when none is on the ground. He raises and lowers the barrel as the keys do,
 * to where a tapped shot meets the target as both move, and fires once it is there, at most once in `laying` seconds.
 * A bomb he has seen falling for `seesBomb` seconds that would burst on him he drives away from, to `clear` of it,
 * and he backs away from a vehicle on the road that comes within `standoff` of him, so as not to ram it; otherwise he
 * keeps the tank at `keepAt` of its ground, with room to drive either way.
 */
class Gunner {
  constructor(scene) {
    this.scene = scene
    this.wait = laying
  }

  target() {
    const { scene } = this, { tank } = scene
    const seen = scene.hostiles.filter(({ body }) => body.alive && scene.inView(body) && body.x > tank.x)
    const byDistance = (a, b) => a.body.x - b.body.x
    const ground = seen.filter(({ sort }) => sort !== 'plane').sort(byDistance)
    // an armed one has a controller that fires at the tank
    const armed = ground.filter(({ controllers }) => controllers.length)
    return (armed[0] ?? ground[0] ?? seen.sort(byDistance)[0])?.body
  }

  /** The barrel's elevation at which a shot at the tank's charge meets `target`, as near as the barrel can lay it. */
  elevationFor(target) {
    const { tank } = this.scene, speed = tank.force, pull = tank.gravity * tankKind.shellFall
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
    const { scene } = this, { tank } = scene
    const bombs = scene.hostiles.filter(({ sort }) => sort === 'plane')
      .flatMap(({ body }) => body.bombBay ?? [body.bomb]).filter(bomb => bomb?.active && bomb.stateTime >= seesBomb)
    for (const bomb of bombs) {
      const time = (bomb.vy + Math.sqrt(bomb.vy ** 2 + 2 * bomb.pull * Math.max(0, bomb.y))) / bomb.pull
      const lands = bomb.x + bomb.vx * time, off = lands - (tank.x + tank.vx * time)
      if (Math.abs(off) > tank.size.length / 2 + bombBurst + clear) continue
      // away from it if there is room that way; past it, toward it, only if it falls behind him
      const away = off > 0 ? -tank.forward : tank.forward
      const room = away > 0 ? tank.bounds.max - tank.x : tank.x - tank.bounds.min
      return room > tank.size.length || away === tank.forward ? away : 0
    }
    return 0
  }

  /** Whether a living vehicle on the road ahead has come within `standoff` of the tank. */
  crowded() {
    const { scene } = this, { tank } = scene
    return scene.hostiles.some(({ sort, body }) => sort === 'ground' && body.alive && body.x > tank.x
      && body.x - body.size.length / 2 - (tank.x + tank.size.length / 2) < standoff)
  }

  update(dt) {
    const { tank } = this.scene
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

/**
 * The player in the tank, firing as a gunner does or as the computer's own driver; or in the plane, which the
 * computer's own escort pilot flies for him.
 */
export const tactics = {
  gunner: { vehicle: 'tank', player: scene => new Gunner(scene) },
  tank: { vehicle: 'tank' },
  plane: { vehicle: 'plane' },
}

/** The mouth of the tank's barrel at `elevation`, its turret to the front. */
function muzzleAt(tank, elevation) {
  const pivot = tank.barrelPivot, { length } = tank.kind.barrel
  return { x: pivot.x + tank.forward * Math.cos(elevation) * length, y: pivot.y + Math.sin(elevation) * length }
}

/** The scene with none of the page a scene takes over: its constructor runs on a parent that does nothing. */
function made() {
  const parent = Object.getPrototypeOf(Trieste)
  Object.setPrototypeOf(Trieste, class {})
  try {
    return new Trieste()
  } finally {
    Object.setPrototypeOf(Trieste, parent)
  }
}

/** The computer's controller for the player's `vehicle`, as the scene gives the vehicle the player does not take. */
function computerFor(scene, vehicle) {
  if (vehicle === 'tank') return new TankAI(scene.tank, { clock: scene.session.clock, targets: scene.targets })
  return new EscortPilot(scene.partisanPlane, { fighters: scene.fighters,
    ground: () => scene.hostiles.filter(({ sort }) => sort !== 'plane').map(({ body }) => body),
    inView: body => scene.inView(body) })
}

/** Plays the road once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic: { vehicle, player } }) {
  Object.assign(canvas2d, { width: 1920, height: 400 })
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(),
    ui: { ended: false, showMessage() {}, clearIntro() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {}, gameLoop: { start() {} }, focusCanvas() {},
    lockPointer() {}, cameraX: 0, cameraY: 0, keyboard: { pressed: {} },
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
    lose: text => {
      outcome ??= { won: false, text }
    },
  })
  await scene.init()
  const preparing = scene.prepare(vehicle)
  await sized(scene.children.filter(child => child.image))
  await preparing
  const keys = scene.controllers.findIndex(controller => controller instanceof TankKeys || controller instanceof PlaneKeys)
  scene.controllers[keys].input?.end?.()
  scene.controllers[keys] = player?.(scene) ?? computerFor(scene, vehicle)
  scene.start()

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    if (Math.round(time / dt) % 30 === 0)
      await new Promise(resolve => {
        setImmediate(resolve)
      })
  }
  const { tank, partisanPlane } = scene
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    tank: tank.health.current / tank.health.maximum, plane: partisanPlane.health.current / partisanPlane.health.maximum,
    // how far along the road the column came, as a share of it
    road: scene.cameraX / scene.levelLength, score: scene.score,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
