/**
 * The Raid on Drvar played by the difficulty bot (`scripts/bot.js`): the scene's own init, start and update run on a
 * game clock of 30 frames a second, and a tactic aims and fires the player's gun in place of the mouse.
 */
import * as THREE from 'three'
import sharp from 'sharp'
import GameSession from '/core/runtime/GameSession.js'
import { standingEye } from '/core/gameplay/controllers/Defender.js'
import GrenadeHand from '/core/gameplay/bodies/characters/GrenadeHand.js'
import World from '/core/World.js'
import WalkKeys from '/core/gameplay/controllers/WalkKeys.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import Drvar from '/scenes/drvar/Main.js'
import { reliefAt } from '/scenes/drvar/assault.js'

// the paratroopers' pictures are drawn at their own size, so each is read for its width and height
THREE.TextureLoader.prototype.loadAsync = async url => {
  const texture = new THREE.Texture()
  const { width, height } = await sharp('.' + decodeURI(url)).metadata()
  texture.image = { width, height }
  return texture
}

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost: past the relief, which wins it. */
const limit = reliefAt + 120
/**
 * How a player aims: he takes `reaction` seconds to see a new target, swings his look round with the mouse at most
 * `swing` radians a second, and fires once he is `onTarget` radians off it at most; guesses, not measured on players.
 */
const reaction = .5, swing = 2, onTarget = .02

/** The angle from `a` to `b`, between -π and π. */
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/** How near his aim and how close to his next shot the cautious player rises. */
const rise = .3
const riseBeforeShot = .25

/**
 * Picks the first of the enemies in his sight by `order`, swings his look onto its eye and fires; keeps his target
 * while it lives and he sees it. One who `ducks` keeps down behind the wall but while he lays his aim on a target.
 */
const shooter = (order, ducks = false) => (scene, trigger, aims) => {
  const { player, targets } = scene
  const { firearm } = scene.trigger
  const held = trigger.attack
  trigger.attack = false
  if (player.dead) return
  const eyeOf = enemy => enemy.eye ?? { x: enemy.x, y: enemy.y, z: enemy.z }
  // he looks over the wall standing
  const standing = standingEye(player)
  const inSight = enemy => apart(enemy, player) <= player.reach && scene.sees(standing, eyeOf(enemy))
  if (!targets.includes(aims.target) || !inSight(aims.target)) {
    aims.target = targets.filter(inSight).sort((a, b) => order(a, b) || apart(a, player) - apart(b, player))[0]
    aims.seen = reaction
  }
  const { target } = aims
  player.crouched = ducks
  if (!target || (aims.seen -= dt) > 0) return
  const to = eyeOf(target), { x, y, z } = standing
  const yaw = turn(player.yaw, Math.atan2(z - to.z, to.x - x))
  const pitch = Math.atan2(to.y - y, Math.hypot(to.x - x, to.z - z)) - player.pitch
  const step = swing * dt
  player.yaw += THREE.MathUtils.clamp(yaw, -step, step)
  player.pitch += THREE.MathUtils.clamp(pitch, -step, step)
  const error = Math.hypot(yaw, pitch)
  player.crouched = ducks && (error > rise || firearm.wait > riseBeforeShot)
  trigger.attack = error < onTarget && !player.crouched && player.heightSettled
    && (firearm.automatic || (!held && firearm.readiness === 1))
}

const firing = enemy => enemy.state === 'aim' || enemy.state === 'attack'
const anyone = () => 0
const shootersFirst = (a, b) => firing(b) - firing(a)

export const tactics = {
  /** An average player's: fires at the nearest enemy he sees. */
  nearest: shooter(anyone),
  /** A careful player's: fires first at the Germans who fire at the yard, and keeps down while he is not aiming. */
  shooters: shooter(shootersFirst, true),
  /** Control run: he stays at the post, crouched and without firing. */
  hold(scene) {
    scene.player.crouched = true
  },
}

/**
 * The scene with its own fields, as its sight and fire, but none of the page a scene takes over: its constructor runs
 * on a parent that does nothing.
 */
function made() {
  const parent = Object.getPrototypeOf(Drvar)
  Object.setPrototypeOf(Drvar, class {})
  try {
    return new Drvar()
  } finally {
    Object.setPrototypeOf(Drvar, parent)
  }
}

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    ui: { ended: false, showMessage() {}, clearGoal() {} }, sceneAudio: { output: { preload() {} }, emit() {} },
    gameLoop: { start() {} }, syncSounds() {}, focusCanvas() {}, lockPointer() {},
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
    lose: text => {
      outcome ??= { won: false, text }
    },
  })
  await scene.init()
  // the tactic aims in place of the mouse and holds the trigger in place of the key; the player holds his post
  const led = [WalkKeys, MouseLook, TouchLook]
  scene.controllers.splice(0, Infinity, ...scene.controllers.filter(controller => !led.some(kind => controller instanceof kind)))
  scene.world.remove(...scene.world.objects.filter(object => object instanceof FirstPersonView))
  const trigger = { attack: false, end() {} }
  scene.trigger.input = trigger
  scene.start()
  const aims = {}

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic(scene, trigger, aims)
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
    comrades: scene.comrades.filter(comrade => comrade.alive).length,
    felled: scene.enemies.filter(enemy => enemy.dead).length, wave: scene.wave + 1,
    shots: scene.player.shotsFired,
    grenades: scene.world.objects.filter(part => part instanceof GrenadeHand && (part.grenade.active || part.grenade.bursts > 0)).length,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
