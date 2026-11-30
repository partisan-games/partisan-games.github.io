import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hits, bulletDamage } from '/core/gameplay/durability.js'
import Vehicle, { vehicleKinds } from '/core/gameplay/bodies/vehicles/Vehicle.js'

test('a vehicle stands, drives the way it faces at its speed, and stops where it is destroyed', () => {
  for (const [yaw, way] of [[0, 1], [Math.PI, -1]]) {
    const vehicle = new Vehicle({ kind: vehicleKinds.truck, x: 10, yaw })
    assert.deepEqual(vehicle.states, ['idle', 'move', 'dead'])
    vehicle.update(1)
    assert.equal(vehicle.x, 10)
    vehicle.setState('move')
    for (let i = 0; i < 30; i++) vehicle.update(1 / 30)
    assert.ok(Math.abs(vehicle.x - (10 + way * vehicleKinds.truck.speed)) < 1e-9)
    vehicle.setState('dead')
    const { x } = vehicle
    vehicle.update(1)
    assert.equal(vehicle.x, x)
    assert.equal(vehicle.alive, false)
  }
})

test('a truck falls to a burst of machine-gun bullets, while bullets stop at the armour of the tank and the train', () => {
  const bulletsToDestroy = kind => {
    const vehicle = new Vehicle({ kind })
    let count = 0
    while (vehicle.alive && count < 100) {
      vehicle.takeHit(bulletDamage(vehicle, hits.machineGun.damage))
      count++
    }
    return vehicle.alive ? Infinity : count
  }
  assert.ok(bulletsToDestroy(vehicleKinds.truck) <= 10)
  assert.equal(bulletsToDestroy(vehicleKinds.tank), Infinity)
  assert.equal(bulletsToDestroy(vehicleKinds.train), Infinity)
})
