import test from 'node:test'
import assert from 'node:assert/strict'
import TankGunner from '/core/gameplay/controllers/TankGunner.js'

const tank = { x: 0, size: { length: 6 } }
const enemy = (x, sort = 'ground', armed = false) =>
  ({ body: { x, alive: true, size: { length: 4 } }, sort, controllers: armed ? [{}] : [] })
const gunner = (hostiles, inView = () => true) => new TankGunner(tank, { hostiles: () => hostiles, inView, bombBurst: 3 })

test('a gunner fires at the nearest armed enemy on the ground ahead, then any on the ground, the planes last', () => {
  const plane = enemy(20, 'plane'), lorry = enemy(30), gun = enemy(60, 'ground', true), behind = enemy(-20, 'ground', true)
  assert.equal(gunner([plane, lorry, gun, behind]).target(), gun.body)
  assert.equal(gunner([plane, lorry]).target(), lorry.body)
  assert.equal(gunner([plane]).target(), plane.body)
  assert.equal(gunner([lorry], () => false).target(), undefined, 'not one out of view')
})

test('a gunner backs away from a vehicle that comes too near on the road', () => {
  assert.equal(gunner([enemy(14)]).crowded(), true)
  assert.equal(gunner([enemy(30)]).crowded(), false)
  assert.equal(gunner([enemy(14, 'plane')]).crowded(), false)
})
