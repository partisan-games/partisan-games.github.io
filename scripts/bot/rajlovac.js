/**
 * The Attack on Rajlovac Airfield played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run
 * on a game clock of 30 frames a second, and a tactic leads the fighter in place of the keys and the mouse.
 */
import * as THREE from 'three'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import Rajlovac, { difficulty, exit } from '/scenes/rajlovac/Main.js'
import { fighters } from '/scenes/rajlovac/startScreen.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost. */
const limit = 900
/** How near a plane the fighter comes before he throws, within the bottle's reach. */
const throwFrom = grenades.molotov.distance * .6
/** How far ahead the fighter looks for what blocks his way, in metres. */
const lookAhead = 2

const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const nearest = (bodies, from) => bodies.toSorted((a, b) => apart(a, from) - apart(b, from))[0]

/** Lays the fighter's eye on `point`, `height` metres over its body's middle. */
function lookAt(player, point, height = 0) {
  player.face(point)
  const { x, y, z } = player.eye
  player.pitch = Math.atan2(point.y + height - y, Math.hypot(point.x - x, point.z - z))
}

/** Walks the fighter toward `point`, sidestepping what stands in his way, crouched when he `sneaks`, else running. */
function walkTo(player, point, sneaks) {
  player.face(point)
  player.pitch = 0
  player.crouched = sneaks
  const { eye } = player
  const ahead = new THREE.Vector3(point.x - player.x, 0, point.z - player.z).normalize()
  const blocked = player.isBlocked({ x: eye.x, y: player.y, z: eye.z }, ahead, lookAhead)
  player.steer({ ahead: blocked ? 0 : 1, side: blocked ? 1 : 0, running: !sneaks })
}

/**
 * Burns the nearest plane still whole, coming within `throwFrom` of it; then makes for the way out. With `fights`,
 * stops first to fire at the nearest guard within his sight, which is short in the dark until the alarm, as the guards'
 * own; with `sneaks` goes crouched until the alarm.
 */
const raid = ({ fights, sneaks = false }) => game => {
  const { player, aircraft, guards } = game
  if (player.dead) return
  const sight = game.alarmed ? difficulty.darkGuardSight : difficulty.guardSight
  const guard = fights && nearest(guards.filter(enemy => enemy.alive && apart(enemy, player) < sight), player)
  if (guard) {
    player.steer()
    lookAt(player, guard.eye ?? guard)
    player.attack('attack')
    return
  }
  const plane = nearest(aircraft.filter(body => body.alive), player)
  if (!plane) return walkTo(player, exit, false)
  if (apart(plane, player) > throwFrom) return walkTo(player, plane, sneaks && !game.alarmed)
  player.steer()
  lookAt(player, plane)
  game.throwMolotov()
}

export const tactics = {
  /** A careful player's: creeps up crouched until the alarm and shoots the guards he sees near. */
  sneak: raid({ fights: true, sneaks: true }),
  /** A bold player's: runs from plane to plane and shoots the guards he sees near. */
  fight: raid({ fights: true }),
  /** A hasty player's: runs from plane to plane with his bottles and never stops to shoot. */
  run: raid({ fights: false }),
}

/** A frame's wait for what the game loads meanwhile. */
const nextTurn = () => new Promise(resolve => {
  setImmediate(resolve)
})

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  let outcome = null
  const scene = Object.assign(Object.create(Rajlovac.prototype), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    ui: { ended: false, showMessage() {} }, sceneAudio: { output: { preload() {} }, emit() {} },
    siren: { sounds: [{ play() {} }] }, fighter: fighters[0],
  })
  const meshes = children => children.filter(child => child.mesh).map(child => child.mesh)
  Object.assign(scene, {
    add(...children) {
      this.world.add(...children)
      this.scene.add(...meshes(children))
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
    lose: text => {
      outcome ??= { won: false, text }
    },
  })
  await scene.init()
  scene.session.start()
  // the tactic leads the fighter in place of his keys and look
  const led = [CharacterKeys, MouseLook, TouchLook]
  scene.controllers.splice(0, Infinity, ...scene.controllers.filter(controller => !led.some(kind => controller instanceof kind)))
  // the view of his eyes is only drawn
  scene.world.remove(...scene.world.objects.filter(object => object instanceof FirstPersonView))
  scene.playerInput = { special: false, end() {} }

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic(scene)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    await nextTurn()
  }
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: scene.player.health.current / scene.player.health.maximum,
    planes: scene.aircraft.filter(plane => plane.alive).length,
    // how far from the way out the fighter ended
    left: Math.round(apart(scene.player, exit)),
    comrades: scene.comrades.filter(comrade => comrade.alive).length,
    guards: scene.guards.filter(guard => guard.dead).length, shots: scene.player.shotsFired,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
