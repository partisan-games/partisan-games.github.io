/**
 * The Assault on Šolta played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on a game
 * clock of 30 frames a second, and a tactic sails the boat in place of the keys.
 */
import { sized } from './pictures.js'
import { canvas2d, viewport } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Solta from '/scenes/solta/Main.js'

const dt = 1 / 30
/** The longest a game may last, in seconds. */
const limit = 900
/** How many seconds late a player sees what comes. */
const reaction = .25
/** How far ahead he looks for a mine, in metres, and how far beside its line he keeps from it. */
const mineAhead = 60, mineClear = 5
/** How near ahead he lets a vessel come, in metres: past its gun's reach, within his own. */
const standoff = 32
/** How far his gun reaches, in metres. */
const gunReach = 40
/** How steeply he turns to change his line, in radians a metre off it, and at most. */
const steer = .08, steepest = .6

/**
 * Full ahead, firing all along, he keeps in line with the vessel in play to hit it, or with `line` of the channel's
 * height when none is; he swings round a mine ahead; and, if `rockets`, fires one at a vessel in line within reach.
 */
const helmsman = ({ line, rockets, evade = false }) => (scene, keys, look) => {
  const { player } = scene
  // the wheel he turns all along, toward the heading he last chose
  if (look.yaw !== undefined) {
    keys.right = player.yaw > look.yaw + .02
    keys.left = player.yaw < look.yaw - .02
  }
  if ((look.wait -= dt) > 0) return
  look.wait = reaction
  Object.assign(keys, { up: true, attack: true, attack2: false })
  if (player.dead) return
  const { pxPerMeter } = scene.projection
  let wanted = viewport.height * line / pxPerMeter
  const vessel = scene.encounter.boat?.body
  if (vessel?.alive && evade) wanted = viewport.height * (vessel.z * pxPerMeter < viewport.height / 2 ? .7 : .3) / pxPerMeter
  else if (vessel?.alive && vessel.x > player.x) {
    wanted = vessel.z
    // his gun reaches farther than theirs, so he holds off out of their reach while he fires
    keys.up = vessel.x - player.x > standoff
    keys.attack2 = rockets && Math.abs(vessel.z - player.z) < 1.5 && vessel.x - player.x < 40
  }
  // a mine ahead between him and his line, or on it, he passes on the side he is on
  const mine = scene.minefield.mines.map(({ body }) => body).find(body => body.alive && body.x > player.x
    && body.x - player.x < mineAhead && Math.min(player.z, wanted) - mineClear < body.z && body.z < Math.max(player.z, wanted) + mineClear)
  if (mine) wanted = mine.z + Math.sign(player.z - mine.z || 1) * mineClear
  let yaw = -Math.max(-steepest, Math.min(steepest, steer * (wanted - player.z)))
  // within his gun's reach he points it at the vessel, his rounds flying the way he heads
  if (vessel?.alive && !evade && vessel.x > player.x && vessel.x - player.x < gunReach)
    yaw = Math.atan2(-(vessel.z - player.z), vessel.x - player.x)
  look.yaw = yaw
}

export const tactics = {
  /** Away from the vessel in play, across the channel from it. */
  evade: helmsman({ line: .5, rockets: false, evade: true }),
  /** In the middle of the channel, saving no rocket. */
  middle: helmsman({ line: .5, rockets: true }),
  /** Along the upper side, without rockets. */
  gun: helmsman({ line: .35, rockets: false }),
}

function made() {
  const parent = Object.getPrototypeOf(Solta)
  Object.setPrototypeOf(Solta, class {})
  try {
    return new Solta()
  } finally {
    Object.setPrototypeOf(Solta, parent)
  }
}

/** Plays the game once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  Object.assign(canvas2d, { width: 1920, height: 1080 })
  viewport.required = { width: 1920, height: 400 }
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), canvas: canvas2d, stage: 0,
    ui: { ended: false, outro: null, showMessage() {} }, audioChildren: [],
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {},
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
    lose: text => {
      outcome ??= { won: false, text: text ?? 'the boat sank' }
    },
  })
  scene.init()
  await sized([scene.playerView])
  scene.session.start()
  scene.input.end?.()
  const keys = { up: false, down: false, left: false, right: false, attack: false, attack2: false, end() {} }
  scene.input = keys
  scene.keys.input = keys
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
  const { player } = scene
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: player.health.current / player.health.maximum, stage: scene.stage + 1,
    // how far along the stage the boat came, as a share of it
    along: Math.round((scene.projection.point(player).x - scene.startX) / (scene.finishX - scene.startX) * 100) / 100,
    rockets: player.rockets,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
