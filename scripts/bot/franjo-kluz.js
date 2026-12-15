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
import { airspeed } from '/core/gameplay/bodies/aircraft/Potez.js'
import Flak from '/core/gameplay/bodies/artillery/Flak.js'
import { bombPull } from '/core/gameplay/bodies/projectiles/Bomb.js'
import { earthGravity } from '/core/gameplay/gravity.js'
import { inputLayouts } from '/core/io/inputLayouts.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost. */
const limit = 300
const pxPerMeter = 30.8
/**
 * How often a player looks again and changes the keys he holds, in seconds; a guess, not measured on players. In an air
 * raid, where the same raids would play every run alike, it varies by up to `spread` of itself each look, as a player's.
 */
const reaction = .2, spread = .5
/** How near the height he wants he holds the plane, in metres, and how near a raider's height he fires. */
const level = .5, inLine = .8
/**
 * How far ahead he fights a bomber or a scout at its height, and how near it he climbs over it, in metres. A fighter
 * passes by him on its own, so he holds his height for it: climbing toward one is what rams it.
 */
const fightAt = 90, passOver = 30
/**
 * In an air raid a raider from behind overtakes him, if he flies slower than a Ju 87, and he falls in behind it,
 * `behind` metres back as he fires. He looks `ahead` seconds forward along every plane's flight, in steps of `step`,
 * and takes the height nearest the one he wants along which none comes within `margin` metres of him, reckoning that
 * he climbs at `climb` and dives at `dive` metres a second; he tries his own height, the one he wants, and `clear`
 * metres over and under each plane. Within `wait` metres of the runway he flies his slowest while raiders are left.
 */
const raid = { behind: 12, ahead: 2, step: .1, margin: 2.5, climb: 5, dive: 8, clear: 7, wait: 400 }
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

/** The first second, within `raid.ahead`, at which `body` comes within `margin` metres of the plane flying to `height`, or Infinity. */
function meeting(player, body, height, margin) {
  const reachX = (player.size.length + body.size.length) / 2 + margin
  const reachY = (player.size.height + body.size.height) / 2 + margin
  for (let time = 0; time <= raid.ahead; time += raid.step) {
    const rise = height - player.y
    const y = player.y + Math.sign(rise) * Math.min(Math.abs(rise), (rise > 0 ? raid.climb : raid.dive) * time)
    const dx = body.x + body.vx * time - (player.x + player.vx * time), dy = body.y + body.vy * time - y
    if (Math.abs(dx) < reachX && Math.abs(dy) < reachY) return time
  }
  return Infinity
}

/**
 * The height and pace he wants in an air raid, cruising `height` metres above the ground at `speed`: he takes the
 * height of the nearest bomber or scout ahead and falls in behind one flying his way, by a height no plane meets him
 * on, or else the one on which he meets one last. Slow as he is, he keeps out of reach of the machine guns on the
 * ground, which kill him in one burst. `steering` tells that a plane
 * stands in the way of a height he weighs.
 */
function raidFight({ player, raiders, inPlay, enemies }, { height, speed }) {
  const ground = player.groundAt(player.x)
  const floor = ground + Math.max(3, ...enemies.map(({ body }) => body)
    .filter(body => body.alive && !(body instanceof Flak) && body.reach && Math.abs(body.x - player.x) < body.reach + raid.behind)
    .map(body => body.reach + 3))
  const planes = raiders.map(({ body }) => body).filter(body => body.alive && inPlay.has(body) && Math.abs(body.x - player.x) < fightAt)
  const target = planes.filter(body => !(body instanceof Fighter) && body.x > player.x).sort((a, b) => a.x - b.x)[0]
  const aim = Math.max(floor, target ? target.y : ground + height)
  const firstMeeting = (h, margin) => Math.min(...planes.map(body => meeting(player, body, h, margin)))
  const heights = [aim, player.y, ...planes.flatMap(body => [body.y - raid.clear, body.y + raid.clear])].filter(h => h >= ground + 3)
  const scored = heights.map(h => ({
    h, hits: firstMeeting(h, 0), meets: firstMeeting(h, raid.margin), wide: firstMeeting(h, 2 * raid.margin),
  }))
  // under the guns' reach he goes only to keep clear of a plane, as a ram is sure death and a burst may miss; he
  // takes a height clear by twice the margin, as he holds his height only roughly, else one clear by the margin
  const above = list => list.some(({ h }) => h >= floor) ? list.filter(({ h }) => h >= floor) : list
  const wide = above(scored.filter(c => c.wide === Infinity)), clear = above(scored.filter(c => c.meets === Infinity))
  const free = wide.length ? wide : clear
  // with no height clear by the margin he takes the one he rams last, then the one met last, then the nearest, so as
  // not to cross a plane's path
  const later = (c, best) => c.hits !== best.hits ? c.hits > best.hits : c.meets !== best.meets ? c.meets > best.meets
    : Math.abs(c.h - player.y) < Math.abs(best.h - player.y)
  const wanted = free.length ? free.reduce((best, c) => Math.abs(c.h - aim) < Math.abs(best.h - aim) ? c : best).h
    : scored.reduce((best, c) => later(c, best) ? c : best).h
  const pace = target?.vx > 0 ? target.vx + Math.sign(target.x - player.x - raid.behind) * 2 : speed
  return { wanted, pace, steering: scored.some(({ meets }) => meets < Infinity) }
}

/**
 * Flies at `height` metres above the ground and `speed` metres a second; fights the bombers and scouts ahead at their
 * height, climbing over one about to meet him, and fires at a fighter in line ahead; keeps over the ruin; takes off, and lets the plane down onto the runway at the
 * end, slowest. He looks again every `reaction` seconds.
 */
const pilot = ({ height, speed }) => (scene, keys, look) => {
  if ((look.wait -= dt) > 0) return
  look.wait = reaction * (scene.mission.airRaid ? 1 + spread * (Math.random() - .5) * 2 : 1)
  const { player, raiders, inPlay, aerodrom, ruinBody, mission } = scene
  Object.assign(keys, { left: false, right: false, up: false, down: false, attack: false })
  keys.keyboard.pressed[bombKey] = false
  if (player.dead) return
  const ground = player.groundAt(player.x)
  let wanted = ground + height, pace = speed, steering = false
  const flying = raiders.map(({ body }) => body)
    .filter(body => body.alive && inPlay.has(body) && body.x > player.x && body.x - player.x < fightAt)
  const ahead = flying.filter(body => !(body instanceof Fighter)).sort((a, b) => a.x - b.x)[0]
  if (mission.airRaid) ({ wanted, pace, steering } = raidFight(scene, { height, speed }))
  else if (ahead) {
    wanted = Math.max(ground + 3, ahead.y)
    if (ahead.x - player.x < passOver) wanted = ahead.y + 8
  }
  // in an air raid he fires at whatever is ahead within its own height, as the raiders are many and come back
  keys.attack = flying.some(body => Math.abs(body.y - player.y) < (mission.airRaid ? body.size.height / 2 : inLine))
  // a fighter near follows his height late, so he holds it while it passes
  const fighterNear = raiders.some(({ body }) => body.alive && inPlay.has(body) && body instanceof Fighter
    && Math.abs(body.x - player.x) < fightAt)
  // he bombs the guns that fire at him: the flak and the armed vehicles
  const strikes = bombFall(player)
  const gun = scene.enemies.map(({ body }) => body)
    .some(body => body.alive && typeof body.aimAt === 'function' && Math.abs(body.x - strikes) < bombAim + body.size.length / 2)
  keys.keyboard.pressed[bombKey] = gun && !player.isGrounded
  const flakNear = scene.enemies.some(({ body }) => body instanceof Flak && body.alive && Math.abs(body.x - player.x) < jink.near)
  if (flakNear && scene.alarm.raised && !steering) wanted += jink.swing * Math.sin(scene.session.clock.now * 2 * Math.PI / jink.period)
  // swinging for the flak would take him into a fighter passing above or below, so he holds his height for it first,
  // unless a bomber is in his way
  if (fighterNear && !steering) wanted = look.held ??= player.y
  else look.held = null
  // he keeps over the ruin and whatever stands on the ground ahead, the wrecks included
  const obstacles = [...mission.solidRuin ? [ruinBody] : [], ...scene.solids.filter(body => !raiders.some(raider => raider.body === body))]
  for (const body of obstacles) {
    const from = body.x - body.size.length / 2, to = body.x + body.size.length / 2
    if (player.x < to + 3 && from - player.x < 40) wanted = Math.max(wanted, body.y + body.size.height / 2 + 2.5)
  }
  const toRunway = aerodrom.runway.left / pxPerMeter + onto - player.x
  const raidOver = !mission.airRaid || raiders.every(({ body }) => body.dead)
  // raiders still up near the runway he waits for at his slowest, as they come round again
  if (!raidOver && toRunway < raid.wait) pace = Math.min(pace, airspeed.min)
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

/**
 * Each mission flown low, high or above the reach of the guns on the ground, `low1` … `top2`; an air raid, where the
 * height matters little in the fight, flown slower or faster than the Ju 87s, `slow3` … `fast3`.
 */
export const tactics = Object.fromEntries(missions.flatMap((mission, i) => mission.airRaid ? [
  [`slow${i + 1}`, { mission: i, fly: pilot({ height: 20, speed: 8 }) }],
  [`steady${i + 1}`, { mission: i, fly: pilot({ height: 20, speed: 10 }) }],
  [`fast${i + 1}`, { mission: i, fly: pilot({ height: 20, speed: 14 }) }],
] : [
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
    raiders: scene.raiders.filter(({ body }) => body.dead).length, ammo: player.ammo,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
