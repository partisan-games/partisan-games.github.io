/**
 * First Partisan Wings played by the difficulty bot (`scripts/bot.js`): the scene's own init, start and update run on a
 * game clock of 30 frames a second, and a tactic flies the Potez by its keys, one mission a run.
 */
import * as THREE from 'three'
import { readFile } from 'node:fs/promises'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import { hits } from '/core/gameplay/durability.js'
import FreePlaneKeys from '/core/gameplay/controllers/FreePlaneKeys.js'
import Kozara, { continueWithMission, goal, missions } from '/scenes/kozara/Main.js'
import { bombFall } from '/scenes/kozara/bombMark.js'

// the land's heights load from disk as the site serves them
globalThis.fetch = async url => new Response(await readFile('.' + decodeURI(url)))

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost. */
const limit = 600
/** How often a player looks again and changes the keys he holds, in seconds; a guess, not measured on players. */
const reaction = .2
/**
 * How near the red ring must come to a target's edge for him to drop a bomb, in metres, and how far past the last
 * target he flies on before he turns back for another pass; guesses.
 */
const ringOn = 5, overshoot = 500
/** How far from the base he starts down, in metres, and the speed he comes down at, in metres a second. */
const approach = 1000, landingSpeed = 32
/** How many seconds ahead he looks at the land he will fly over. */
const lookAhead = 3

const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle))
const bearing = (from, to) => Math.atan2(-(to.z - from.z), to.x - from.x)

/** How far the red ring is from `target`'s footprint, in metres on the ground. */
function ringOff(ring, target) {
  const c = Math.cos(target.yaw), s = Math.sin(target.yaw), dx = ring.x - target.x, dz = ring.z - target.z
  const along = Math.abs(dx * c - dz * s) - target.size.length / 2, across = Math.abs(dx * s + dz * c) - target.size.width / 2
  return Math.hypot(Math.max(0, along), Math.max(0, across))
}

/** Holds the key `name` for `seconds`, and the opposite one, `other`, not at all. */
function hold(holds, name, other, seconds) {
  holds[name] = seconds
  holds[other] = 0
}

/** Taps the bank keys to turn the plane's heading by `off` radians, positive to its left, unbanking in time. */
function steer(player, holds, off) {
  const { handling: h, gravity } = player
  const rate = h.rollRate * Math.max(player.authority, .3), k = gravity / Math.max(player.speed, 1)
  // the heading it still gains while it rolls level again
  const stopping = Math.sign(player.roll) === Math.sign(off) ? k * -Math.log(Math.cos(Math.abs(player.roll))) / rate : 0
  const left = Math.abs(off) - stopping
  if (left < .01) return hold(holds, 'strafeLeft', 'strafeRight', 0)
  const seconds = Math.abs(player.roll) > .3 ? reaction : Math.min(reaction, Math.sqrt(left / (k * rate)))
  if (off > 0) hold(holds, 'strafeLeft', 'strafeRight', seconds)
  else hold(holds, 'strafeRight', 'strafeLeft', seconds)
}

/** Taps the elevator keys to take the plane's nose to `pitch`, as the trim, let go, levels it. */
function nose(player, holds, pitch) {
  const free = player.pitch * Math.exp(-2 * reaction), off = pitch - free
  const seconds = Math.min(reaction, Math.abs(off) / (player.handling.pitchRate * Math.max(player.authority, .1)))
  if (Math.abs(off) < .005) hold(holds, 'forward', 'back', 0)
  else if (off > 0) hold(holds, 'forward', 'back', seconds)
  else hold(holds, 'back', 'forward', seconds)
}

/** Moves the throttle toward `throttle`. */
function gas(player, holds, throttle) {
  const off = throttle - player.throttle, seconds = Math.min(reaction, Math.abs(off) / player.handling.throttleRate)
  if (off > 0) hold(holds, 'lookUp', 'lookDown', seconds)
  else hold(holds, 'lookDown', 'lookUp', seconds)
}

/** The highest land under the plane and along its nose for the next `lookAhead` seconds. */
function groundAhead(player) {
  let highest = player.groundAt(player.x, player.z)
  for (let t = .5; t <= lookAhead; t += .5) {
    const metres = player.speed * t
    highest = Math.max(highest, player.groundAt(player.x + Math.cos(player.yaw) * metres, player.z - Math.sin(player.yaw) * metres))
  }
  return highest
}

/** The nose that takes the plane to `height` in about two seconds, no steeper than `steepest`. */
const climbTo = (player, height, steepest = .3) =>
  Math.asin(Math.max(-steepest, Math.min(steepest, (height - player.y) / 2 / Math.max(player.speed, 1))))

/**
 * Flies `height` metres over the land at the throttle he was given: while he has bombs, over the nearest living target
 * ahead, dropping one whenever the red ring is on any; past the last one, on `overshoot` metres and round again. With
 * none left, home, and down near the base, wings level and slow.
 */
const pilot = height => (scene, keys, look) => {
  for (const name in look.holds) {
    look.holds[name] -= dt
    keys[name] = look.holds[name] > 0
  }
  if ((look.wait -= dt) > 0) return
  look.wait = reaction
  const { player, home } = scene
  if (!player.alive) return
  const { holds } = look
  const targets = scene.mission.trainAt ? [scene.train].filter(train => train.alive) : scene.convoy.filter(car => car.alive)
  keys.attack = Boolean(scene.gun.aimed())
  if (!player.airborne) {
    gas(player, holds, 0)
    return
  }
  const ring = bombFall(player, player.groundAt)
  if (!targets.length && !scene.mission.trainAt) scene.returnFromConvoy()
  holds.attack2 = !scene.returning && ring && targets.some(target => ringOff(ring, target) < ringOn) ? reaction : 0
  let toward = null, wanted = groundAhead(player) + height, { throttle } = look, steepest = .3
  if (!scene.returning) {
    const fall = ring ? Math.hypot(ring.x - player.x, ring.z - player.z) : 0
    const ahead = target => {
      const dx = target.x - player.x, dz = target.z - player.z
      return dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)
    }
    const coming = targets.filter(target => ahead(target) > fall + 20 && Math.abs(wrap(bearing(player, target) - player.yaw)) < 1)
    const nearest = list => list.reduce((best, target) => !best
      || Math.hypot(target.x - player.x, target.z - player.z) < Math.hypot(best.x - player.x, best.z - player.z) ? target : best, null)
    if (coming.length) look.outbound = false
    else if (!look.outbound) look.outbound = true
    const last = nearest(targets)
    if (look.outbound && last && Math.hypot(last.x - player.x, last.z - player.z) > overshoot) look.outbound = false
    toward = look.outbound ? null : nearest(coming.length ? coming : targets)
  } else {
    toward = home
    const away = Math.hypot(home.x - player.x, home.z - player.z)
    if (away < approach) {
      wanted = player.groundAt(player.x, player.z) + Math.max(-3, Math.min(height, height * (away - goal.field / 4) / approach))
      throttle = Math.min(throttle, (landingSpeed / player.handling.top) ** 2)
      steepest = .08
      if (player.y - player.groundAt(player.x, player.z) < 15) toward = null
    }
  }
  if (toward) steer(player, holds, wrap(bearing(player, toward) - player.yaw))
  else hold(holds, 'strafeLeft', 'strafeRight', 0)
  nose(player, holds, climbTo(player, wanted, steepest))
  gas(player, holds, throttle)
}

/** Each mission flown low, at the height it starts at and high, `low1` … `high2`. */
export const tactics = Object.fromEntries(missions.flatMap((_, i) => [
  [`low${i + 1}`, { mission: i, fly: pilot(25) }],
  [`mid${i + 1}`, { mission: i, fly: pilot(50) }],
  [`high${i + 1}`, { mission: i, fly: pilot(90) }],
]))

/** The scene with none of the page a scene takes over: its constructor runs on a parent that does nothing. */
function made() {
  const parent = Object.getPrototypeOf(Kozara)
  Object.setPrototypeOf(Kozara, class {})
  try {
    return new Kozara()
  } finally {
    Object.setPrototypeOf(Kozara, parent)
  }
}

/** Plays a mission once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic: { mission, fly } }) {
  continueWithMission(mission)
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    enlisted: new Map(), ui: { ended: false, showMessage() {}, clearGoal() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, gameLoop: { start() {} }, syncSounds() {}, focusCanvas() {},
    lockPointer() {},
  })
  const meshes = children => children.filter(child => child.mesh).map(child => child.mesh)
  Object.assign(scene, {
    add(...children) {
      this.world.add(...children)
      this.scene.add(...meshes(children))
    },
    remove(...children) {
      this.world.remove(...children)
      this.scene.remove(...meshes(children))
    },
    addMesh(...added) {
      this.scene.add(...added)
    },
    removeMesh(...removed) {
      this.scene.remove(...removed)
    },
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
  await scene.init()
  // the tactic holds the keys in place of the keyboard
  const keys = { end() {} }
  for (const controller of scene.controllers) controller.input?.end?.()
  scene.controllers.splice(0, Infinity, new FreePlaneKeys(scene.player, keys, { canDrop: () => !scene.returning }), { handleInput: () => {
    scene.gun.firing = keys.attack
  } })
  scene.start()
  const look = { wait: 0, holds: {}, throttle: scene.player.throttle }
  // what took the Potez's strength, by what fired at it
  const hurt = { train: 0, ground: 0, pursuer: 0, other: 0 }
  const takeHit = scene.player.takeHit.bind(scene.player)
  scene.player.takeHit = (damage, source) => {
    const { stack } = new Error()
    const by = stack.includes('Pursuer') ? 'pursuer' : stack.includes('GroundFire') ? (damage >= hits.cannon20.damage ? 'train' : 'ground') : 'other'
    hurt[by] += damage
    return takeHit(damage, source)
  }

  let time = 0
  let waitedForPursuer = false
  for (; time < limit; time += dt) {
    if (outcome) break
    fly(scene, keys, look)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    if (scene.pursuerLoad && !waitedForPursuer) {
      await scene.pursuerLoad
      waitedForPursuer = true
    }
    if (Math.round(time / dt) % 30 === 0)
      await new Promise(resolve => {
        setImmediate(resolve)
      })
  }
  const { player } = scene
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: player.health.current / player.health.maximum,
    wrecked: scene.convoy.filter(car => !car.alive).length, train: scene.train?.health.current, bombs: player.bombsLeft,
    home: Math.round(Math.hypot(scene.home.x - player.x, scene.home.z - player.z)),
    hurt: Object.entries(hurt).map(([by, amount]) => `${by} ${Math.round(amount)}`).join(' '),
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
