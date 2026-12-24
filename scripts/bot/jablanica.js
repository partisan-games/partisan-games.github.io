/**
 * The Battle for Jablanica played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on a
 * game clock of 30 frames a second, and a tactic lays and fires the gun in place of the keys and the mouse.
 */
import * as THREE from 'three'
import GameSession from '/core/runtime/GameSession.js'
import GameLoop from '/core/GameLoop.js'
import World from '/core/World.js'
import UI from '/ui/UI.js'
import CannonScene from '/scenes/jablanica/Main.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost. */
const limit = 900
const gravity = 9.82
/** The charge the player gives a shot, between the meter's 10 and 25, and the full charge for what it does not reach. */
const power = { usual: 16, full: 25 }
/**
 * The player as guessed, not measured on players: he sees a new target after `reaction` seconds, first lays the gun
 * `firstMiss` metres off it at most on each axis, and moves his aim `correction` of the way from a burst to the target,
 * in range and to the side as he sees it from the gun, never more than `farthest` metres from the target.
 */
const player = { reaction: .5, firstMiss: 1.5, correction: .6, farthest: 3 }
/** How near the barrel's bearing and elevation must come to the aim, in radians, for the player to fire. */
const laid = .01

const spread = size => (Math.random() * 2 - 1) * size

/** The elevation that sends a shell of speed `v` from `from` to `to`, the lower of the two, or null out of reach. */
function elevation(from, to, v) {
  const d = Math.hypot(to.x - from.x, to.z - from.z)
  const h = to.y - from.y
  const root = v ** 4 - gravity * (gravity * d * d + 2 * h * v * v)
  return root < 0 ? null : Math.atan((v * v - Math.sqrt(root)) / (gravity * d))
}

/** A post's soldier who fires back, at a slit rather than on his way to one. */
const manned = post => Boolean(post.slit && !post.destination)

/**
 * Picks a target by `order` once the last one falls and lays the gun on it with the error of a player who corrects his
 * aim after each burst; charges and fires once the gun is laid and loaded.
 */
const gunLayer = order => (scene, input, state) => {
  const { muzzle } = scene
  if (!scene.posts.includes(state.target)) {
    const from = muzzle.getWorldPosition(new THREE.Vector3())
    const way = muzzle.getWorldDirection(new THREE.Vector3())
    const bearingTo = post => Math.abs(Math.atan2(post.position.x - from.x, from.z - post.position.z) - Math.atan2(way.x, -way.z))
    state.target = scene.posts.toSorted((a, b) => order(a, b) || bearingTo(a) - bearingTo(b))[0]
    state.seen = player.reaction
    state.offset = state.target && new THREE.Vector3(spread(player.firstMiss), spread(player.firstMiss) / 2, spread(player.firstMiss))
    state.burst = null
  }
  Object.assign(input, { left: false, right: false, up: false, down: false })
  if (!state.target || (state.seen -= dt) > 0) return
  const from = muzzle.getWorldPosition(new THREE.Vector3())
  if (state.burst) {
    const target = state.target.position
    const range = new THREE.Vector3(target.x - from.x, 0, target.z - from.z)
    const short = range.length() - Math.hypot(state.burst.x - from.x, state.burst.z - from.z)
    range.normalize()
    const wide = (state.burst.x - from.x) * range.z - (state.burst.z - from.z) * range.x
    const aside = new THREE.Vector3(range.z, 0, -range.x)
    state.offset.addScaledVector(range, short * player.correction).addScaledVector(aside, -wide * player.correction)
      .clampLength(0, player.farthest)
    state.burst = null
  }
  const aim = state.target.position.clone().add(state.offset)
  const way = muzzle.getWorldDirection(new THREE.Vector3())
  const off = Math.atan2(aim.x - from.x, from.z - aim.z) - Math.atan2(way.x, -way.z)
  const { max } = scene.player.pitchRange
  const usual = elevation(from, aim, power.usual)
  state.charge = usual !== null && usual < max ? power.usual : power.full
  const rise = Math.min(elevation(from, aim, state.charge) ?? max, max) - Math.asin(way.y)
  input.left = off < -laid / 2
  input.right = off > laid / 2
  input.up = rise > laid / 2
  input.down = rise < -laid / 2
  const onTarget = Math.abs(off) < laid && Math.abs(rise) < laid
  // held while the crew loads and it charges, let go to fire; a shot let go before the gun is loaded waits for it
  input.jump = input.jump ? scene.power.value < state.charge : onTarget && !state.flying
}

const anyone = () => 0
const gunnersFirst = (a, b) => manned(b) - manned(a)

export const tactics = {
  /** An average player's: fires at the defender nearest his aim. */
  nearest: gunLayer(anyone),
  /** A careful player's: fires first at the machine gunners at the slits, who fire back. */
  gunners: gunLayer(gunnersFirst),
}

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  let outcome = null
  const scene = Object.assign(Object.create(CannonScene.prototype), {
    scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(75, 16 / 9, .1, 1000),
    canvas: document.getElementById('canvas-2d'),
    session: new GameSession(), gameLoop: new GameLoop(() => {}), world: new World(), syncSounds() {},
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
  })
  scene.ui = new UI(scene, { showControls: false })
  await scene.init()
  scene.cannon.sounds.forEach(sound => {
    sound.play = () => {}
  })
  const input = { left: false, right: false, up: false, down: false, jump: false, pressed: {}, end() {} }
  scene.controllers.find(controller => controller.input === scene.input).input = input
  scene.input = input
  const state = { shots: 0 }
  const explode = scene.explode.bind(scene)
  scene.explode = point => {
    state.burst = new THREE.Vector3(point.x, point.y, point.z)
    explode(point)
  }
  const shoot = scene.shoot.bind(scene)
  // a shot the ceasefire or the crew holds back puts no shell in the air
  scene.shoot = () => {
    const flying = scene.shells.length
    shoot()
    state.shots += scene.shells.length - flying
  }
  const strength = scene.defenders.living
  scene.session.start()
  scene.gameLoop.start()

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    // the player accepts the garrison's surrender
    if (scene.surrender.pending) scene.surrender.resolve(true)
    state.flying = scene.shells.length > 0
    tactic(scene, input, state)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
  }
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    crew: scene.crew.members.filter(member => member.health.alive).length,
    felled: strength - scene.defenders.living, shots: state.shots,
  }
  scene.gameLoop.stop()
  scene.world.end(scene.player)
  scene.session.dispose()
  scene.ui.end()
  return result
}
