/**
 * The Breakout from Crveni Krst played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run
 * on a game clock of 30 frames a second, and a tactic leads the prisoner in place of the keys and the mouse.
 */
import * as THREE from 'three'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import CrveniKrst from '/scenes/crveni-krst/Main.js'
import CampNavigation from '/scenes/crveni-krst/CampNavigation.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost. */
const limit = 600
/** How far a player shoots at a guard he sees, as far as the mist lets him see one (Main's `mist`). */
const sight = 30
/** Game seconds between two looks for the way out, as a player finds it anew round what blocks him. */
const rethink = 1

const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/**
 * The next point of `route` the prisoner is not yet on or past: one nearer the point after it than this one is, so
 * a route found again from where he stands does not send him back to the point behind him.
 */
const nextPoint = (route, at) => {
  while (route.length > 1 && (apart(route[0], at) < .6 || apart(route[1], at) <= apart(route[0], route[1]))) route.shift()
  return route[0]
}

/** The nearest first aid kit with some left, once the prisoner has lost half his health, as a player goes for one. */
const firstAidFor = ({ player, firstAids }) => player.health.current * 2 < player.health.maximum && firstAids
  .filter(firstAid => firstAid.energy)
  .sort((a, b) => Math.hypot(a.position.x - player.x, a.position.z - player.z) - Math.hypot(b.position.x - player.x, b.position.z - player.z))[0]

/**
 * Makes for the gate the shortest way through the camp, by a first aid kit when hurt; with `fights`, stops to fire at
 * the nearest guard in sight first, as a player who has the rifle does, and with `sneaks` goes crouched, which guards
 * hardly see, else runs.
 */
const escape = ({ fights, sneaks = false }) => (game, elapsed) => {
  const { player, enemies, navigation, sees, maze } = game
  if (player.dead) return
  const guard = fights && enemies
    .filter(enemy => enemy.alive && Math.hypot(enemy.x - player.x, enemy.z - player.z) < sight && sees(player.eye, enemy.eye))
    .sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0]
  if (guard) {
    player.steer()
    player.face(guard)
    const { x, y, z } = player.eye, to = guard.eye
    player.pitch = Math.atan2(to.y - y, Math.hypot(to.x - x, to.z - z))
    player.attack('attack')
    return
  }
  game.since += elapsed
  if (game.since >= rethink || !game.route.length) {
    game.route = navigation.route(player, firstAidFor(game)?.position ?? maze.exitPosition)
    game.since = 0
  }
  const point = nextPoint(game.route, player)
  if (!point) return player.steer()
  player.face(point)
  player.pitch = 0
  player.crouched = sneaks
  player.steer({ ahead: 1, running: !sneaks })
}

export const tactics = {
  /** A careful player's: sneaks for the gate and shoots every guard he sees on the way. */
  sneak: escape({ fights: true, sneaks: true }),
  /** A bold player's: runs for the gate and shoots every guard he sees on the way. */
  fight: escape({ fights: true }),
  /** A hasty player's: runs for the gate and never stops to shoot. */
  run: escape({ fights: false }),
}

/** A frame's wait for what the game loads meanwhile. */
const nextTurn = () => new Promise(resolve => {
  setImmediate(resolve)
})

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  let outcome = null
  const scene = Object.assign(Object.create(CrveniKrst.prototype), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    ui: { ended: false }, sceneAudio: { output: { preload() {} }, emit() {} },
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
  // the tactic leads the prisoner in place of his keys and look
  const led = [CharacterKeys, MouseLook, TouchLook]
  scene.controllers.splice(0, Infinity, ...scene.controllers.filter(controller => !led.some(kind => controller instanceof kind)))
  // the view of his eyes is only drawn
  scene.world.remove(...scene.world.objects.filter(object => object instanceof FirstPersonView))
  const queries = scene.camp.queries()
  const state = Object.assign(Object.create(scene), {
    navigation: new CampNavigation(queries.isBlocked), sees: queries.sees,
    // the way out the tactic follows, found again every `rethink` seconds
    route: [], since: rethink,
  })

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic(state, dt)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    await nextTurn()
  }
  const { x, z } = scene.maze.exitPosition
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: scene.player.health.current / scene.player.health.maximum,
    guards: scene.enemies.filter(enemy => enemy.alive).length,
    // how far from the gate the prisoner ended
    left: Math.round(Math.hypot(scene.player.x - x, scene.player.z - z)),
    companions: scene.escapees.filter(({ body }) => body.alive).length,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
