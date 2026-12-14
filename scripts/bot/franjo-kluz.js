/**
 * Franjo Kluz played by the difficulty bot (`scripts/bot.js`): the scene's own init, start and update run on a game
 * clock of 30 frames a second, and a tactic flies the Potez in place of the keys, one mission a run.
 */
import { sized } from './pictures.js'
import { canvas2d, viewport } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import FranjoKluz, { continueWithMission } from '/scenes/franjo-kluz/Main.js'
import { missions } from '/scenes/franjo-kluz/missions.js'
import Fighter from '/core/gameplay/bodies/aircraft/Fighter.js'
import Flak from '/core/gameplay/bodies/artillery/Flak.js'
import { bombPull } from '/core/gameplay/bodies/projectiles/Bomb.js'
import { earthGravity } from '/core/gameplay/gravity.js'
import { inputLayouts } from '/core/io/inputLayouts.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost. */
const limit = 300
const pxPerMeter = 30.8
/** How often a player looks again and changes the keys he holds, in seconds; a guess, not measured on players. */
const reaction = .2
/** How near the height he wants he holds the plane, in metres, and how near a raider's height he fires. */
const level = .5, inLine = .8
/**
 * How far ahead he fights a bomber or a scout at its height, and how near it he climbs over it, in metres. A fighter
 * passes by him on its own, so he holds his height for it: climbing toward one is what rams it.
 */
const fightAt = 90, passOver = 30
/** How far before the runway he lets the plane down, in metres, and how far onto it he aims to touch it. */
const approach = 60, onto = 10
/** How far ahead in time he reckons where the plane will be, in seconds, so as not to sink past the height he wants. */
const foresee = .5
/** Within `near` metres of a living flak gun he swings up and down `swing` metres every `period` seconds, so its shells, laid ahead of where he flies, miss. */
const jink = { near: 80, swing: 3, period: 2 }
/** How near the point his bomb would strike a gun on the ground must be for him to let it go, in metres. */
const bombAim = 2
const { bombKey } = inputLayouts.potez

/** Where along x a bomb let go now strikes the ground under it. */
function bombFall(player) {
  const pull = bombPull(earthGravity), height = player.y - player.groundAt(player.x)
  const time = (player.vy + Math.sqrt(player.vy ** 2 + 2 * pull * Math.max(0, height))) / pull
  return player.x + player.vx * time
}

/**
 * Flies at `height` metres above the ground and `speed` metres a second; fights the bombers and scouts ahead at their
 * height, climbing over one about to meet him, and fires at a fighter in line ahead; keeps over the ruin; takes off, and lets the plane down onto the runway at the
 * end, slowest. He looks again every `reaction` seconds.
 */
const pilot = ({ height, speed }) => (scene, keys, look) => {
  if ((look.wait -= dt) > 0) return
  look.wait = reaction
  const { player, raiders, inPlay, aerodrom, ruinBody, mission } = scene
  Object.assign(keys, { left: false, right: false, up: false, down: false, attack: false })
  keys.keyboard.pressed[bombKey] = false
  if (player.dead) return
  const ground = player.groundAt(player.x)
  let wanted = ground + height, pace = speed
  const flying = raiders.map(({ body }) => body)
    .filter(body => body.alive && inPlay.has(body) && body.x > player.x && body.x - player.x < fightAt)
  const ahead = flying.filter(body => !(body instanceof Fighter)).sort((a, b) => a.x - b.x)[0]
  if (ahead) {
    wanted = Math.max(ground + 3, ahead.y)
    if (ahead.x - player.x < passOver) wanted = ahead.y + 8
  }
  keys.attack = flying.some(body => Math.abs(body.y - player.y) < inLine)
  // a fighter near follows his height late, so he holds it while it passes
  const fighterNear = raiders.some(({ body }) => body.alive && inPlay.has(body) && body instanceof Fighter
    && Math.abs(body.x - player.x) < fightAt)
  // he bombs the guns that fire at him: the flak and the armed vehicles
  const strikes = bombFall(player)
  const gun = scene.enemies.map(({ body }) => body)
    .some(body => body.alive && typeof body.aimAt === 'function' && Math.abs(body.x - strikes) < bombAim + body.size.length / 2)
  keys.keyboard.pressed[bombKey] = gun && !player.isGrounded
  const flakNear = scene.enemies.some(({ body }) => body instanceof Flak && body.alive && Math.abs(body.x - player.x) < jink.near)
  if (flakNear && scene.alarm.raised) wanted += jink.swing * Math.sin(scene.session.clock.now * 2 * Math.PI / jink.period)
  // swinging for the flak would take him into a fighter passing above or below, so he holds his height for it first
  if (fighterNear) wanted = look.held ??= player.y
  else look.held = null
  // he keeps over the ruin and whatever stands on the ground ahead, the wrecks included
  const obstacles = [...mission.solidRuin ? [ruinBody] : [], ...scene.solids.filter(body => !raiders.some(raider => raider.body === body))]
  for (const body of obstacles) {
    const from = body.x - body.size.length / 2, to = body.x + body.size.length / 2
    if (player.x < to + 3 && from - player.x < 40) wanted = Math.max(wanted, body.y + body.size.height / 2 + 2.5)
  }
  const toRunway = aerodrom.runway.left / pxPerMeter + onto - player.x
  const raidOver = !mission.airRaid || raiders.every(({ body }) => body.dead)
  if (toRunway < approach && raidOver) {
    // down to the ground only once over the runway
    const overRunway = player.x * pxPerMeter > aerodrom.runway.left + 2 * pxPerMeter
    wanted = overRunway ? ground - 2 : ground + Math.max(1.5, height * toRunway / approach)
    pace = 0
  }
  if (player.isGrounded && toRunway > approach) {
    keys.up = true
    return
  }
  const coming = player.y + player.vy * foresee
  keys.up = coming < wanted - level
  keys.down = coming > wanted + level
  keys.right = player.airspeed < pace
  keys.left = player.airspeed > pace + 1
}

/** Each mission flown low, high or above the reach of the guns on the ground: `low1` … `top3`. */
export const tactics = Object.fromEntries(missions.flatMap((mission, i) => [
  [`low${i + 1}`, { mission: i, fly: pilot({ height: 6, speed: 16 }) }],
  [`high${i + 1}`, { mission: i, fly: pilot({ height: 20, speed: 22 }) }],
  [`top${i + 1}`, { mission: i, fly: pilot({ height: 35, speed: 22 }) }],
]))

/** The scene with none of the page a scene takes over: its constructor runs on a parent that does nothing. */
function made() {
  const parent = Object.getPrototypeOf(FranjoKluz)
  Object.setPrototypeOf(FranjoKluz, class {})
  try {
    return new FranjoKluz()
  } finally {
    Object.setPrototypeOf(FranjoKluz, parent)
  }
}

/** Plays a mission once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic: { mission, fly } }) {
  // a window as wide as the flight is drawn for
  Object.assign(canvas2d, { width: 1920, height: 1080 })
  viewport.required = { width: 1920, height: 400 }
  continueWithMission(mission)
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), ui: { ended: false, outro: null, showMessage() {}, clearIntro() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {}, gameLoop: { start() {} }, focusCanvas() {},
    lockPointer() {}, cameraX: 0, cameraY: 0, audioChildren: [],
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
    lose: text => {
      outcome ??= { won: false, text }
    },
    completeMission: text => {
      outcome ??= { won: true, text }
    },
  })
  scene.init()
  await sized([...scene.airfields, scene.ruina])
  scene.start()
  scene.input.end?.()
  const keys = { left: false, right: false, up: false, down: false, attack: false, keyboard: { pressed: {} }, end() {} }
  scene.controllers.find(controller => controller.input).input = keys
  const look = { wait: 0 }

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    fly(scene, keys, look)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    if (Math.round(time / dt) % 30 === 0)
      await new Promise(resolve => {
        setImmediate(resolve)
      })
  }
  const { player } = scene
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: player.health.current / player.health.maximum,
    reached: Math.round(player.x), runway: Math.round(scene.aerodrom.runway.left / pxPerMeter),
    raiders: scene.raiders.filter(({ body }) => body.dead).length,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
