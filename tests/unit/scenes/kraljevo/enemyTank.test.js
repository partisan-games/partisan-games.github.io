import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../../helpers/dom.js'
import GameClock from '/core/runtime/GameClock.js'

let EnemyTank, enemyTank, turretSpeed
before(async() => {
  ;({ default: EnemyTank, enemyTank } = await import('/core3d/actor/tank/EnemyTank.js'))
  ;({ turretSpeed } = await import('/core3d/actor/derived/turretAim.js'))
})

/** A model as a pool tank is: facing -z, a turret with a gun that lays from -16 to 20 degrees, and a muzzle. */
function model() {
  const mesh = new THREE.Group()
  const turret = new THREE.Object3D()
  turret.name = 'turret'
  turret.position.set(0, 1.2, 0)
  const gun = new THREE.Object3D()
  gun.name = 'gun'
  gun.position.set(0, .3, -.5)
  gun.userData.elevation = [-16, 20]
  const muzzle = new THREE.Object3D()
  muzzle.name = 'muzzle'
  muzzle.position.z = -.8
  gun.add(muzzle)
  turret.add(gun)
  mesh.add(turret)
  return mesh
}

/** A tank that drives `path` (along +x by default), a target `at`, and the walls between them. */
function field({ at = { x: 50, z: 0 }, path = [{ x: 0, z: 0 }, { x: 100, z: 0 }], walls = [], random = () => .5 } = {}) {
  const clock = new GameClock()
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 6))
  let taken = 0
  const target = { ...at, y: 1, mesh, alive: true, takeHit: damage => {
    taken += damage
  } }
  const tank = new EnemyTank({ mesh: model(), path, target, solids: [mesh, ...walls], clock, random })
  const run = seconds => {
    for (let i = 0; i < seconds * 30; i++) {
      clock.advance(1 / 30)
      tank.update(1 / 30)
    }
  }
  return { tank, target, clock, run, taken: () => taken }
}

/** The way the turret points, as an angle in the plane of the ground, against the heading of the hull. */
const turretYaw = tank => tank.mesh.getObjectByName('turret').rotation.y

const wall = (x, y = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 6, 20))
  mesh.position.set(x, y, 0)
  return mesh
}

test('it sees the target only within its sight, and only with nothing in between', () => {
  const near = field({ at: { x: 50, z: 0 } })
  assert.equal(near.tank.look(), true)
  const far = field({ at: { x: enemyTank.sight + 10, z: 0 } })
  assert.equal(far.tank.look(), false)
  const hidden = field({ at: { x: 50, z: 0 }, walls: [wall(25)] })
  assert.equal(hidden.tank.look(), false, 'a wall stands between')
  hidden.target.alive = false
  hidden.clock.advance(1)
  assert.equal(hidden.tank.look(), false, 'a dead target is not seen')
})

test('it drives its path, slows before the last point and stops there; it holds fire where it sees no one', () => {
  const { tank, run } = field({ at: { x: 500, z: 0 }, path: [{ x: 0, z: 0 }, { x: 30, z: 0 }] })
  run(3)
  assert.equal(tank.state, 'drive')
  assert.ok(tank.x > 0 && tank.speed > 0, 'it sets out')
  run(5)
  const slowing = tank.speed
  assert.ok(slowing < enemyTank.speed, 'it slows before the point')
  run(20)
  assert.ok(tank.arrived && tank.speed < .01, 'it stops at the last point')
  assert.ok(Math.abs(tank.x - 30) < enemyTank.arrive + 1)
  assert.equal(tank.shotsFired, 0)
})

test('its turret turns toward the target at a limited speed, and it fires only once the gun lies on it, from a halt', () => {
  // the target is abeam: the turret has half a turn, a quarter at its speed, to go
  const { tank, run, clock, taken } = field({ at: { x: 10, z: 40 } })
  run(1)
  assert.ok(Math.abs(turretYaw(tank)) <= turretSpeed * 1 + 1e-9, 'it turns no faster than its speed')
  assert.ok(Math.abs(turretYaw(tank)) > 0, 'but it turns')
  clock.advance(enemyTank.firstShot)
  run(1)
  assert.equal(tank.state, 'aim', 'it halts to aim')
  assert.equal(tank.shotsFired, 0, 'with the gun still off the target it holds fire')
  assert.equal(taken(), 0)
  run(10)
  assert.equal(tank.shotsFired, 1, 'once the gun lies on it, it fires')
  assert.ok(tank.speed < .05, 'from a halt')
  const { turn } = tank.aim.offBy(new THREE.Vector3(10, 1, 40))
  assert.ok(Math.abs(turn) < enemyTank.tolerance * 3, 'the gun lies on the target')
})

test('the farther the target, the more its shell misses', () => {
  const shot = x => {
    const { tank, clock, run, taken } = field({ at: { x, z: 0 } })
    clock.advance(enemyTank.firstShot)
    run(15)
    return { fired: tank.shotsFired, taken: taken() }
  }
  const near = shot(30), far = shot(enemyTank.sight - 3)
  assert.ok(near.fired >= 1 && far.fired >= 1)
  assert.equal(near.taken, enemyTank.damage * near.fired, 'near, every shell strikes')
  assert.equal(far.taken, 0, 'far, they fall wide')
})

test('a shell bursts on a wall that rises between the tank and its target, which it does not strike', () => {
  const { tank, taken } = field({ at: { x: 50, z: 0 } })
  const blocking = wall(25)
  tank.solids.push(blocking)
  tank.fire()
  for (let i = 0; i < 300 && tank.shell.flying; i++) tank.fly(1 / 60)
  assert.equal(taken(), 0)
  assert.ok(Math.abs(tank.lastBlast.x - 24.5) < .1, 'it bursts on the face of the wall')
  assert.equal(tank.shotsFired, 1)
})

test('hit, it turns its front to the shooter, and holds still while it does', () => {
  // it drives along +x; the shooter stands to its side and far off
  const { tank, target, run } = field({ at: { x: 20, z: -90 } })
  run(2)
  assert.ok(tank.speed > 0)
  tank.takeHit(10)
  run(.5)
  assert.ok(tank.speed < enemyTank.speed, 'it stops to turn')
  run(3)
  const toShooter = Math.atan2(-(target.z - tank.z), target.x - tank.x)
  assert.ok(Math.abs(Math.atan2(Math.sin(tank.yaw - toShooter), Math.cos(tank.yaw - toShooter))) < .05, 'its front faces him')
  run(enemyTank.shield)
  assert.ok(tank.speed > 0, 'when the shield time has passed it drives on')
})

test('badly damaged, it drives back the way it came and fires no more', () => {
  const { tank, run, clock, taken } = field({ at: { x: 50, z: 0 } })
  run(6)
  const reached = tank.x, fired = tank.shotsFired, struck = taken()
  tank.takeHit(tank.health.maximum * (1 - enemyTank.retreatBelow) + 1)
  clock.advance(enemyTank.firstShot + enemyTank.interval)
  run(40)
  assert.equal(tank.retreating, true)
  assert.ok(tank.x < reached, 'it has gone back')
  assert.equal(tank.shotsFired, fired, 'it does not fire while it withdraws')
  assert.equal(taken(), struck)
  assert.ok(tank.arrived, 'and stops where it came in')
})

test('a destroyed tank is a wreck: it stops, does not fire, and is hit no more', () => {
  const { tank, run, clock } = field({ at: { x: 50, z: 0 } })
  run(3)
  assert.equal(tank.takeHit(tank.health.maximum), true)
  assert.equal(tank.state, 'wreck')
  clock.advance(enemyTank.firstShot)
  run(10)
  assert.ok(tank.speed < .01)
  assert.equal(tank.shotsFired, 0)
  assert.equal(tank.alive, false)
})

test('the Renault R35 of the pool is an enemy tank: it drives with its belts running, turns its turret, and wrecks', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { descriptionOf, vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { default: EnemyTankModel } = await import('/core3d/actor/tank/EnemyTankModel.js')
  const { loadedModel, requestModel } = await import('/core3d/assets/models.js')
  const { kraljevo } = await import('/scenes/kraljevo/kraljevo.js')
  const { kind, entries } = kraljevo.panzers
  await requestModel(vehicles[kind].model)
  const clock = new GameClock()
  const target = { x: -30, y: 1, z: 90, alive: true, takeHit() {} }
  const tank = new EnemyTank({ mesh: loadedModel(vehicles[kind].model).clone(), path: entries[0].path, target,
    solids: [], clock, kind: vehicles[kind].kind })
  const view = new EnemyTankModel(tank, { partMotion: descriptionOf(kind).partMotion })
  for (let i = 0; i < 150; i++) {
    clock.advance(1 / 30)
    tank.update(1 / 30)
    view.update(1 / 30, i / 30)
  }
  assert.ok(tank.z < entries[0].path[0].z, 'it drove down the road, toward -z')
  assert.ok(Math.abs(turretYaw(tank)) > 0, 'its turret turned toward the target')
  tank.takeHit(tank.health.maximum)
  view.update(1 / 30, 5)
  assert.equal(tank.state, 'wreck')
  view.end()
})
