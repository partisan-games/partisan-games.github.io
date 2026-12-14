/**
 * The Partisan Railway played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on a game
 * clock of 30 frames a second; the picture of the station is skipped, as one who has seen it may, and a tactic lays
 * and fires the gun in place of the mouse.
 */
import * as THREE from 'three'
import sharp from 'sharp'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import Ostrelj from '/scenes/ostrelj/Main.js'

/**
 * The relief of the line is read from a height map's pixels, which the page draws on a canvas: here the picture is
 * decoded from disk and the canvas hands its pixels back.
 */
const pixels = new WeakMap()
const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')
Object.defineProperty(HTMLImageElement.prototype, 'src', {
  ...src,
  set(value) {
    src.set.call(this, value)
    if (!String(value).includes('/heightmaps/')) return
    sharp('.' + decodeURI(value)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }).then(({ data, info }) => {
      Object.assign(this, { width: info.width, height: info.height })
      pixels.set(this, new Uint8ClampedArray(data))
      this.dispatchEvent(new Event('load'))
    })
  },
})
const { getContext } = HTMLCanvasElement.prototype
HTMLCanvasElement.prototype.getContext = function(type, ...rest) {
  if (type !== '2d') return getContext.call(this, type, ...rest)
  // what else is drawn, as the station's sign, is only seen
  const context = {
    drawImage(image) {
      context.image = image
    },
    getImageData() {
      return { data: pixels.get(context.image) }
    },
    measureText: text => ({ width: text.length * 10 }),
  }
  return new Proxy(context, { get: (target, name) => name in target ? target[name] : () => {}, set: () => true })
}

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost. */
const limit = 900
/** How far off a target, in radians, the gun may point and still fire, as a player fires once he is on it. */
const onTarget = .02
/**
 * How a player lays the gun: he takes `reaction` seconds to see a new target and swings the gun round with the mouse
 * at most `swing` radians a second; these are the bot's guesses, not measured from players.
 */
const reaction = .5, swing = 2
/** The target each game's gunner is on, by the scene, and how long he has had it. */
const aims = new WeakMap()
/** `value` brought toward `goal` by at most `step`. */
const toward = (value, goal, step) => value + Math.max(-step, Math.min(step, goal - value))

const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/**
 * Lays the gun on the first target by `order` and fires while it is on it; the game's own list of targets holds only
 * those a round can hit now.
 */
const gunner = order => (scene, trigger) => {
  const { player, targets, enemies } = scene
  const kinds = new Map(enemies.map(enemy => [enemy.body, enemy]))
  const [target] = targets.filter(body => body.alive)
    .map(body => ({ body, enemy: kinds.get(body), distance: apart(body, player) }))
    .sort(order)
  trigger.attack = false
  if (!target) return
  const { x, y, z } = target.body
  const { eye } = player
  const yaw = Math.atan2(player.z - z, x - player.x)
  const pitch = Math.min(player.pitchRange.max, Math.max(player.pitchRange.min, Math.atan2(y - eye.y, Math.hypot(x - eye.x, z - eye.z))))
  const aim = aims.get(scene)
  if (aim?.body !== target.body) aims.set(scene, { body: target.body, for: 0 })
  const held = aims.get(scene)
  held.for += dt
  if (held.for < reaction) return
  const turn = Math.atan2(Math.sin(yaw - player.yaw), Math.cos(yaw - player.yaw))
  player.yaw += toward(0, turn, swing * dt)
  player.pitch = toward(player.pitch, pitch, swing * dt)
  trigger.attack = Math.abs(turn) + Math.abs(pitch - player.pitch) < onTarget
}

const nearer = (a, b) => a.distance - b.distance
/** The plane, the machine gun nests, the bombers and the miner first: what does most harm to the train. */
const danger = ({ enemy }) => !enemy ? 3 : enemy.nest ? 2 : enemy.man?.bomber || enemy.man?.miner ? 1 : 0
const threatsFirst = (a, b) => danger(b) - danger(a) || nearer(a, b)

export const tactics = {
  /** An average player's: fires at the nearest target. */
  nearest: gunner(nearer),
  /** A careful player's: fires first at the plane, the nests, the bombers and the miner, then at the nearest man. */
  threats: gunner(threatsFirst),
}

/** A frame's wait for what the game loads meanwhile. */
const nextTurn = () => new Promise(resolve => {
  setImmediate(resolve)
})

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  let outcome = null
  const scene = Object.assign(Object.create(Ostrelj.prototype), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    ui: { ended: false, message: null, showMessage() {}, renderStartScreen() {} },
    sceneAudio: { emit() {}, output: { preload() {} } }, audioChildren: [],
    gameLoop: { start() {}, pause() {}, unpause() {} },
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
  })
  await scene.init()
  scene.session.start()
  scene.skipButton = { remove() {} }
  scene.skipFilm()
  let time = 0
  // the train runs on to the fight, where the picture ends at the gun
  for (; !scene.flakView && time < limit; time += dt) {
    scene.session.update(dt)
    scene.update(dt, time)
    await nextTurn()
  }
  scene.startFight()
  // the tactic lays the gun in place of the mouse and pulls its trigger in place of the key
  const led = [MouseLook, TouchLook]
  scene.controllers.splice(0, Infinity, ...scene.controllers.filter(controller => !led.some(kind => controller instanceof kind)))
  const trigger = { attack: false }
  scene.trigger.input = trigger

  const fought = time
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic(scene, trigger)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    await nextTurn()
  }
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time: time - fought,
    health: scene.player.health.current / scene.player.health.maximum,
    comrades: scene.boarders.filter(({ body }) => body.alive).length,
    felled: scene.felled,
    // how far down the line the train came
    travel: Math.round(scene.travel),
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
