/**
 * Operation Ratweek played by the difficulty bot (`scripts/bot.js`): the scene's own init, start and update run on a
 * game clock of 30 frames a second, and a tactic flies the B-25 and fires its rockets in place of the keys.
 */
import * as THREE from 'three'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Ratweek from '/scenes/ratweek/Main.js'

const dt = 1 / 30
/** Game seconds after which a flight that has not ended counts as lost. */
const limit = 900
/**
 * How a player flies: he takes `reaction` seconds to pick a new target, steers onto it till the ring on the ground is
 * `across` metres beside it at most, and fires once the ring is on it; guesses, not measured on players.
 */
const reaction = .5, across = 1.5
/** The seconds ahead a player reckons where the drifting plane will lay its ring, so as not to swing past the target. */
const lead = .4
/**
 * A player under fire does not fly straight: till the ring is `settle` metres short of his target he swings side to
 * side, a way every `weave` seconds, and only then lines up; guesses, not measured on players.
 */
const settle = 150, weave = 1
/**
 * The metres around a civil house, a cart, a refugee or his horse a player keeps his ring from, so that neither the
 * rocket nor its blast, which fells a man about 8 m off, strikes them.
 */
const spare = 10
/** What costs points, which a player spares. */
const civil = new Set(['civil', 'civilian', 'horse'])

/** The points of what a player fires at, as the scene scores them; civil houses and what scores nothing he spares. */
const points = { 'fleeing-train': 60, factory: 50, bridge: 40, train: 30, flak: 20, 'armored-car': 20, tank: 25, tower: 15,
  truck: 10, rifleman: 5 }

/**
 * Picks the first of the living targets ahead by `order` and steers the ring on the ground onto it, firing a rocket
 * whenever the ring is on any target; the gunners fire at any fighter in the air.
 */
const pilot = order => (scene, keys, aims) => {
  const { player, buildings, fighters } = scene
  Object.assign(keys, { left: false, right: false, attack: fighters.some(fighter => fighter.alive) })
  if (player.dead || scene.returnFlight) return
  const aim = player.aim()
  if (!aim) return
  // only what the ring has not yet passed can still be struck
  const living = buildings.map(({ body }) => body)
    .filter(body => body.alive && body.kind in points && body.z < aim.z + body.size.width / 2 && Math.abs(body.x) <= player.limit)
  if (!living.includes(aims.target)) {
    aims.target = living.sort((a, b) => order(a, b) || b.z - a.z)[0]
    aims.seen = reaction
  }
  const { target } = aims
  // whatever the ring passes over, he fires at; a landmark's length lies across the route, along x, as its hit box
  const onTarget = body => Math.abs(body.x - aim.x) <= across + body.size.length / 2
    && Math.abs(body.z - aim.z) <= body.size.width / 2 + across
  const civilNear = buildings.some(({ body }) => civil.has(body.kind) && body.alive
    && Math.hypot(body.x - aim.x, body.z - aim.z) < spare)
  if (living.some(onTarget) && !civilNear) player.dropBomb()
  const swing = Math.floor(scene.session.clock.now / weave) % 2 ? 1 : -1
  if (!target || (aims.seen -= dt) > 0 || aim.z - target.z > settle) {
    keys.right = swing > 0
    keys.left = swing < 0
    return
  }
  const drift = target.x - aim.x - player.velocity.x * lead
  keys.right = drift > across
  keys.left = drift < -across
}

const anyone = () => 0
const richest = (a, b) => (points[b.kind] ?? 0) - (points[a.kind] ?? 0)

export const tactics = {
  /** An average player's: fires at the nearest target ahead. */
  nearest: pilot(anyone),
  /** A greedy player's: goes first for what scores most, trains, factories and bridges. */
  points: pilot(richest),
}

/**
 * The scene with its own fields, but none of the page a scene takes over: its constructor runs on a parent that does
 * nothing.
 */
function made() {
  const parent = Object.getPrototypeOf(Ratweek)
  Object.setPrototypeOf(Ratweek, class {})
  try {
    return new Ratweek()
  } finally {
    Object.setPrototypeOf(Ratweek, parent)
  }
}

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    ui: { ended: false, showMessage() {}, clearIntro() {} }, sceneAudio: { output: { preload() {} }, emit() {} },
    gameLoop: { start() {} }, syncSounds() {}, focusCanvas() {}, lockPointer() {},
  })
  Object.assign(scene, {
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
  })
  await scene.init()
  await scene.prepare('Mitchell')
  // the tactic steers and fires in place of the keys
  const keys = { left: false, right: false, up: false, down: false, attack: false, end() {} }
  scene.keys.input = keys
  scene.start()
  const aims = {}

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic(scene, keys, aims)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    await new Promise(resolve => {
      setImmediate(resolve)
    })
  }
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: scene.player.health.current / scene.player.health.maximum,
    score: scene.score, travelled: Math.round(scene.travelled),
    fighters: scene.fighters.filter(fighter => fighter.dead).length,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
