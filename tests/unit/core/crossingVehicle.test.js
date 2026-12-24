import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import VehicleGun from '/core/gameplay/VehicleGun.js'
import { createPageElements } from '../helpers/dom.js'

let CrossingVehicle, burnTime
before(async() => {
  createPageElements()
  ;({ default: CrossingVehicle, burnTime } = await import('/core/actor/vehicles/CrossingVehicle.js'))
})

const camera = { cameraX: 0, width: 100 }

test('a crossing vehicle comes in at the edge, fires only in sight, and is gone once past the far edge', () => {
  let shots = 0
  const vehicle = new CrossingVehicle({ x: 0, feet: 50, pixelsPerMeter: 10, direction: 1, camera, speed: 4, length: 2,
    gun: new VehicleGun({ interval: 1, first: .5 }) })
  vehicle.fire = () => ++shots > 0
  assert.equal(vehicle.x, -10, 'its front at the edge')
  for (let step = 0; step < 10; step++) vehicle.update(.1)
  assert.equal(shots, 1, 'half a second after it came into sight, then once a second')
  for (let step = 0; step < 30 && !vehicle.gone; step++) vehicle.update(.1)
  assert.equal(vehicle.gone, true)
  const fired = shots
  vehicle.update(5)
  assert.equal(shots, fired, 'out of sight it holds its fire')
})

test('a gun with nothing to hit keeps its shell and fires as soon as it has, at most its shells', () => {
  const gun = new VehicleGun({ interval: 1, first: 0, shells: 2 })
  assert.equal(gun.update(.1, true, () => false), false)
  assert.equal(gun.update(5, true, () => false), false)
  assert.equal(gun.update(.1, true), true, 'it fires at once, not after a whole interval')
  assert.equal(gun.update(.5, true), false)
  assert.equal(gun.update(.5, true), true)
  assert.equal(gun.update(5, true), false, 'out of shells')
})

test('a crossing vehicle set on fire stops, holds its fire, burns where it caught and is a cold wreck after its burn time', () => {
  let shots = 0
  const vehicle = new CrossingVehicle({ x: 100, feet: 50, pixelsPerMeter: 10, direction: -1, camera, speed: 4, length: 2,
    durability: 'mediumTank', gun: new VehicleGun({ interval: .1, first: 0 }) })
  vehicle.fire = () => ++shots > 0
  vehicle.contains = x => Math.abs(x - vehicle.x) < 10
  assert.equal(vehicle.ignite(vehicle.x + 50, 40), false, 'a bottle beside it misses')
  assert.equal(vehicle.ignite(vehicle.x - 5, 40), true)
  assert.equal(vehicle.ignite(vehicle.x - 5, 40), false, 'it catches once')
  const [fire] = vehicle.children
  const { x } = vehicle
  vehicle.update(burnTime / 2)
  fire.update(.1)
  assert.equal(vehicle.x, x)
  assert.equal(shots, 0)
  assert.deepEqual({ x: fire.flame.x, y: fire.flame.y }, { x: x - 5, y: 40 }, 'the fire is where the bottle hit')
  assert.ok(fire.flame.sparks.length > 0)
  assert.ok(!vehicle.destroyed && vehicle.health.current < vehicle.health.maximum)
  vehicle.update(burnTime / 2)
  assert.equal(vehicle.destroyed, true)
  fire.update(.1)
  assert.equal(fire.flame.sparks.length, 0, 'the wreck no longer burns')
  vehicle.update(1)
  assert.equal(vehicle.x, x)
  assert.equal(vehicle.ignite(vehicle.x, 40), false)
})

test('a crossing vehicle with no durability does not catch fire', () => {
  const vehicle = new CrossingVehicle({ x: 0, feet: 50, pixelsPerMeter: 10, direction: 1, camera, speed: 4, length: 2 })
  vehicle.contains = () => true
  assert.equal(vehicle.ignite(0, 0), false)
})
