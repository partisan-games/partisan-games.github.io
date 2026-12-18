import { test } from 'node:test'
import assert from 'node:assert/strict'
import RearGun, { rearGun } from '/scenes/kozara/rearGun.js'

const plane = { x: 0, y: 100, z: 0, yaw: 0, alive: true, airborne: true }
const target = (x, z, bulletShare = 1) => ({ x, y: 0, z, alive: true, bulletShare, health: 0, takeHit(damage) {
  this.health += damage
} })

test('Mitracić fires at the nearest target behind or beside the plane, not one ahead or out of reach', () => {
  const behind = target(-150, 0), beside = target(0, 250), ahead = target(120, 0), far = target(-rearGun.reach - 10, 0)
  const gun = new RearGun(plane, [ahead, far, beside, behind], () => 0)
  for (let i = 0; i < 30; i++) gun.update(.1)
  assert.equal(gun.shots, Math.ceil(3 / rearGun.interval), 'a burst every interval')
  assert.ok(behind.health > 0, 'the nearest one out of the nose\'s way')
  assert.equal(ahead.health + far.health + beside.health, 0)
})

test('his bullets do not hurt a tank, and he holds fire on the ground', () => {
  const tank = target(-100, 0, 0), gun = new RearGun(plane, [tank], () => 0)
  gun.update(1)
  assert.equal(gun.shots, 1)
  assert.equal(tank.health, 0)
  const landed = new RearGun({ ...plane, airborne: false }, [target(-100, 0)], () => 0)
  landed.update(5)
  assert.equal(landed.shots, 0)
})
