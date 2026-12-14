/**
 * The Siege of Kraljevo played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on a game
 * clock of 30 frames a second, and a tactic drives the tank in place of the keys.
 */
import * as THREE from 'three'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import { buildRest } from '/core3d/assets/piecesOnDemand.js'
import { tankGun } from '/core3d/physics/TankGun.js'
import EnemyTank from '/core3d/actor/tank/EnemyTank.js'
import Kraljevo from '/scenes/kraljevo/Main.js'
import { kraljevo } from '/scenes/kraljevo/kraljevo.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost. */
const limit = 900

/** The angle from `a` to `b`, between -π and π. */
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

/** Where the tank faces and the way toward `point` from it, as angles round the vertical, +x being to its left. */
function bearing(mesh, point) {
  const forward = mesh.getWorldDirection(new THREE.Vector3())
  const { x, z } = mesh.position
  return { off: turn(Math.atan2(forward.x, forward.z), Math.atan2(point.x - x, point.z - z)), distance: Math.hypot(point.x - x, point.z - z) }
}

/** Sets the steering keys toward a point `off` the tank's nose `distance` away, till it is `within` metres of its line. */
function steer(keys, { off, distance }, within) {
  const aside = distance * Math.sin(off)
  keys.left = Math.cos(off) < 0 ? off > 0 : aside > within
  keys.right = Math.cos(off) < 0 ? off < 0 : aside < -within
}

/**
 * Drives up the road; when a target is within sight, creeps on, turns the tank toward the first of them by `order`,
 * charges the shot once the gun is laid on it and has reloaded, and fires when it is charged just past the target.
 */
const drive = order => ({ player, tankGun: gun, guns }, keys) => {
  const { mesh } = player
  const [first] = gun.targets.filter(target => target.alive)
    .map(target => ({ target, armoured: guns.includes(target) || target instanceof EnemyTank, ...bearing(mesh, target) }))
    .filter(({ distance, off }) => distance <= kraljevo.visibility.metres && Math.abs(off) < Math.PI / 2)
    .sort(order)
  if (!first) {
    // back to the middle of the road, some way ahead
    steer(keys, bearing(mesh, { x: 0, z: mesh.position.z + 15 }), 1)
    keys.up = player.speed < 15
    keys.attack = false
    return
  }
  const { off, distance } = first
  steer(keys, first, tankGun.hitWidth / 2)
  const laid = Math.cos(off) > 0 && Math.abs(distance * Math.sin(off)) < tankGun.hitWidth
  keys.up = player.speed < 5
  const ready = gun.reload.ready && !(gun.lastShot && gun.lastShot.age < gun.lastShot.duration)
  // charged just past the target, so the shell comes down on it rather than flying low over the cover before it
  const charged = gun.power >= Math.min(distance + 3, tankGun.range[1])
  keys.attack = gun.held ? !(laid && charged) : laid && ready
}

const nearer = (a, b) => a.distance - b.distance
const threatsFirst = (a, b) => b.armoured - a.armoured || nearer(a, b)

export const tactics = {
  /** An average player's: fires at the nearest target. */
  road: drive(nearer),
  /** A careful player's: fires first at the guns and tanks that can destroy the tank, then at the nearest man. */
  threats: drive(threatsFirst),
}

/** A frame's wait for what the game loads meanwhile, such as the throw of the grenadiers and the way in. */
const nextTurn = () => new Promise(resolve => {
  setImmediate(resolve)
})

/** Plays the level once with `tactic` in the `tank` chosen, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic, tank = 'hotchkiss' }) {
  let outcome = null
  const scene = Object.assign(Object.create(Kraljevo.prototype), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    ui: { ended: false },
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
    victory: text => {
      outcome ??= { won: true, text }
    },
    lose: text => {
      outcome ??= { won: false, text }
    },
  })
  await scene.init()
  await scene.prepare(tank)
  scene.session.start()
  buildRest(scene.distantPieces, { from: () => scene.player.mesh.position, scope: scene.session.presentation })
  scene.player.input.end()
  const keys = { up: false, down: false, left: false, right: false, attack: false, end() {} }
  Object.defineProperties(keys, {
    keyPressed: { get: () => keys.up || keys.down || keys.left || keys.right },
    controlsPressed: { get: () => keys.keyPressed },
  })
  scene.player.input = keys

  let time = 0
  for (; time < limit; time += dt) {
    // the scene's victory and lose set it
    if (outcome) break
    tactic(scene, keys)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    await nextTurn()
  }
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    comrades: scene.comrades.filter(comrade => comrade.alive).length,
    armour: scene.armor.current / scene.armor.maximum,
    // how far up the road the tank came, what it fired and what still stands
    reached: Math.round(scene.player.mesh.position.z), shots: scene.tankGun.shotsFired,
    enemies: scene.enemies.filter(enemy => enemy.alive).length, guns: scene.guns.filter(gun => gun.alive).length,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
