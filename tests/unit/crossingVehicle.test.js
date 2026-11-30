import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import VehicleGun from '/core/gameplay/VehicleGun.js'
import { createPageElements } from './helpers/dom.js'
import { hits } from '/core/gameplay/durability.js'

let CrossingVehicle
before(async() => {
  createPageElements()
  ;({ default: CrossingVehicle } = await import('/core/actor/vehicles/CrossingVehicle.js'))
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

test('blasts on a crossing vehicle take its health, a bundle of grenades more than one, and a wreck stops where it is', () => {
  const vehicle = new CrossingVehicle({ x: 0, feet: 50, pixelsPerMeter: 10, direction: -1, camera, speed: 4, length: 2,
    durability: 'armoredCar' })
  vehicle.contains = () => true
  assert.equal(vehicle.blast(0, 0), true)
  assert.equal(vehicle.destroyed, false, 'one grenade does not wreck an armoured car')
  assert.equal(vehicle.blast(0, 0, hits.grenadeBundle.damage), true)
  assert.equal(vehicle.destroyed, true)
  assert.equal(vehicle.blast(0, 0), false)
  const { x } = vehicle
  vehicle.update(1)
  assert.equal(vehicle.x, x)
})
