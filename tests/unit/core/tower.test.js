import { test } from 'node:test'
import assert from 'node:assert/strict'
import GameClock from '/core/runtime/GameClock.js'
import Tower, { tower as towerGun } from '/core/gameplay/bodies/buildings/Tower.js'
import Warplane from '/core/gameplay/bodies/aircraft/Warplane.js'

const size = { length: 4, height: 10, width: 4 }
const firstRound = gun => {
  const clock = new GameClock(), plane = new Warplane({ clock, x: 30, y: 40, z: -50 })
  const tower = new Tower({ clock, targets: [plane], size, gun, random: () => 1 })
  tower.update(1 / 30)
  const { muzzle } = tower, way = { x: plane.x - muzzle.x, y: plane.y - muzzle.y, z: plane.z - muzzle.z }
  return { launched: tower.rounds.projectiles[0].launched,
    yaw: Math.atan2(-way.z, way.x), pitch: Math.atan2(way.y, Math.hypot(way.x, way.z)) }
}

test('a tower holds its fire until it is ready, as its barrel turns onto the plane', () => {
  const clock = new GameClock(), plane = new Warplane({ clock, x: 30, y: 40, z: -50 })
  let laid = false
  const tower = new Tower({ clock, targets: [plane], size, ready: () => laid })
  tower.update(1 / 30)
  assert.equal(tower.shotsFired, 0)
  laid = true
  tower.update(1 / 30)
  assert.equal(tower.shotsFired, 1)
})

test('a tower fires straight at the plane, and a gun with a spread lays its round up to so far off either way', () => {
  const straight = firstRound(towerGun)
  assert.ok(Math.abs(straight.launched.yaw - straight.yaw) < 1e-9)
  assert.ok(Math.abs(straight.launched.pitch - straight.pitch) < 1e-9)
  const scattered = firstRound({ ...towerGun, spread: .05 })
  assert.ok(Math.abs(scattered.launched.yaw - scattered.yaw - .05) < 1e-9)
  assert.ok(Math.abs(scattered.launched.pitch - scattered.pitch - .05) < 1e-9)
})
