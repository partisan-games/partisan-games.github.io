/**
 * Partisan Squadron played by the difficulty bot (`scripts/bot.js`): the scene's own init, prepare, start and update
 * run on a game clock of 30 frames a second, and a tactic flies one pilot's Spitfire in place of the arrows.
 */
import { sized } from './pictures.js'
import { canvas2d } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Vis from '/scenes/vis/Main.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost: three stages of a minute and more, and landings. */
const limit = 600
/** How often a player looks again and changes the keys he holds, in seconds; a guess, not measured on players. */
const reaction = .2
/**
 * How far ahead in time he sees an enemy round coming at him, in seconds, and how near it must pass, in metres beyond
 * his wings, for him to swerve from it; guesses.
 */
const foresee = 1.5, margin = 1
/** How near across he lines up under an enemy to fire at it, in metres. */
const lineUp = .5
/** The share of the sky, from the bottom, he flies into to pick up a power-up. */
const pickUpLow = .4

/**
 * The rounds in the air and the enemy planes that will come within `margin` of `plane` in the next `foresee` seconds,
 * as all fly on: when each comes nearest, and how far off it is then, across and along. A plane's way is read from
 * where it was when he looked before, in `seen`, as its path flies it without a speed of its own.
 */
function threats(scene, plane, seen) {
  const half = body => Math.max(body.size.width, body.size.length) / 2
  const reach = body => half(plane) + (body.bullets ? half(body) : 0) + margin * plane.distanceScale
  const rounds = scene.waves.enemies.flatMap(({ body }) => body.bullets.projectiles.filter(round => round.active))
  const planes = scene.waves.enemies.map(({ body }) => body).filter(body => body.alive)
  const way = body => {
    if (!body.bullets) return body
    const before = seen.get(body)
    seen.set(body, { x: body.x, z: body.z })
    return before ? { vx: (body.x - before.x) / reaction, vz: (body.z - before.z) / reaction } : { vx: 0, vz: 0 }
  }
  return [...rounds, ...planes].map(body => {
    const { vx: ownX, vz: ownZ } = way(body)
    const x = body.x - plane.x, z = body.z - plane.z, vx = ownX - plane.vx, vz = ownZ - plane.vz
    const time = Math.max(0, -(x * vx + z * vz) / (vx ** 2 + vz ** 2 || 1))
    return { time, x: x + vx * time, z: z + vz * time, reach: reach(body) }
  }).filter(({ time, x, z, reach }) => time < foresee && Math.hypot(x, z) < reach)
}

/**
 * Holds fire all the time and swerves from the rounds about to hit him, away from the nearest one. Otherwise he lines
 * up under the nearest enemy in front of him, or, `weaving`, keeps flying across the sky from side to side, so that
 * fire aimed where he is misses. He keeps near the bottom of the sky, at `height` of it from the bottom, and drops a
 * bomb when `bombAt` enemies or more fly before him at once.
 */
const pilot = ({ height, bombAt, weaving = false }) => (scene, keys, look) => {
  if ((look.wait -= dt) > 0) return
  look.wait = reaction
  const { body: plane } = scene.pilots[0]
  Object.assign(keys, { left: false, right: false, up: false, down: false, attack: true, special: false })
  if (plane.dead) return
  const { minX, maxX, minZ, maxZ } = plane.bounds
  const ahead = scene.waves.enemies.map(({ body }) => body).filter(body => body.alive && body.z < plane.z)
  look.seen ??= new Map()
  const coming = threats(scene, plane, look.seen).sort((a, b) => a.time - b.time)[0]
  let wantedX = plane.x, wantedZ = maxZ - (maxZ - minZ) * height
  // from a round about to hit him he flies the other way from where it will pass, a wingspan off
  const away = coming && Math.hypot(coming.x, coming.z)
  if (coming) {
    wantedX = plane.x - (away ? coming.x / away : 1) * plane.size.width
    wantedZ = plane.z - (away ? coming.z / away : 0) * plane.size.width
  } else if (pickUp(scene, plane))
    ({ x: wantedX, z: wantedZ } = pickUp(scene, plane))
  else if (weaving) {
    // from a third of the way across to two thirds and back
    look.side ??= 1
    const turn = () => minX + (maxX - minX) * (look.side > 0 ? 2 / 3 : 1 / 3)
    if ((plane.x - turn()) * look.side > -plane.size.width) look.side = -look.side
    wantedX = turn()
  } else if (ahead.length) wantedX = ahead.sort((a, b) => Math.abs(a.x - plane.x) - Math.abs(b.x - plane.x))[0].x
  wantedX = Math.min(maxX - plane.size.width, Math.max(minX + plane.size.width, wantedX))
  wantedZ = Math.min(maxZ - plane.size.length, Math.max(minZ + plane.size.length, wantedZ))
  // he steers by where the plane will be a moment on, so as not to swing past
  const x = plane.x + plane.vx * reaction, z = plane.z + plane.vz * reaction
  const near = lineUp * plane.distanceScale
  keys.right = x < wantedX - near
  keys.left = x > wantedX + near
  keys.down = z < wantedZ - near
  keys.up = z > wantedZ + near
  keys.special = ahead.length >= bombAt && !look.bombed
  look.bombed = keys.special
}

/**
 * Where in the sky the nearest power-up falling on the screen is, as a player flies to pick it up when no fire comes
 * at him: the life floating over the sea, the ones a formation leaves; none while he is whole and only a life is there.
 * He waits for one to fall into the lower `pickUpLow` of the sky, as flying up for it takes him among the enemy.
 */
function pickUp(scene, plane) {
  const { projection } = scene
  const origin = projection.point({ x: 0, y: 0, z: 0 }), unit = projection.point({ x: 1, y: 0, z: 1 })
  const place = item => ({ x: (item.x - origin.x) / (unit.x - origin.x), z: (item.y - origin.y) / (unit.y - origin.y) })
  const hurt = plane.health.current < plane.health.maximum
  const items = [...scene.powerUps.items, ...hurt && scene.zdravlje?.visible ? [scene.zdravlje] : []]
    .filter(item => item.visible !== false).map(place)
    .filter(({ z }) => z > plane.bounds.maxZ - (plane.bounds.maxZ - plane.bounds.minZ) * pickUpLow)
  return items.sort((a, b) => Math.hypot(a.x - plane.x, a.z - plane.z) - Math.hypot(b.x - plane.x, b.z - plane.z))[0]
}

/**
 * A careful pilot keeps low and saves his bombs for a crowd; a bold one flies higher, lines up on the enemy and bombs
 * sooner; a weaving one keeps low and on the move across the sky.
 */
export const tactics = {
  careful: pilot({ height: .15, bombAt: 6 }),
  bold: pilot({ height: .4, bombAt: 4 }),
  weaving: pilot({ height: .15, bombAt: 5, weaving: true }),
}

/** The scene with none of the page a scene takes over: its constructor runs on a parent that does nothing. */
function made() {
  const parent = Object.getPrototypeOf(Vis)
  Object.setPrototypeOf(Vis, class {})
  try {
    return new Vis()
  } finally {
    Object.setPrototypeOf(Vis, parent)
  }
}

/** Plays the flight once with `tactic` in a Spitfire, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  Object.assign(canvas2d, { width: 1920, height: 1080 })
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), audioChildren: [],
    ui: { ended: false, showMessage() {}, clearIntro() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {}, gameLoop: { start() {} }, focusCanvas() {},
    lockPointer() {}, cameraX: 0, cameraY: 0,
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
    lose: text => {
      outcome ??= { won: false, text: text ?? 'shot down' }
    },
  })
  scene.init()
  scene.input.end?.()
  const keys = { left: false, right: false, up: false, down: false, attack: false, special: false }
  scene.pilots[0].keys.input = keys
  await scene.prepare(['spitfire'])
  await sized(scene.children.filter(child => child.image))
  scene.start()
  const look = { wait: 0 }

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic(scene, keys, look)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    if (Math.round(time / dt) % 30 === 0)
      await new Promise(resolve => {
        setImmediate(resolve)
      })
  }
  const { body } = scene.pilots[0]
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: body.health.current / body.health.maximum, stage: scene.stage + 1, score: scene.score,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
