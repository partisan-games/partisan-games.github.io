import { test } from 'node:test'
import assert from 'node:assert/strict'
import RearGun, { rearGun } from '/scenes/kozara/rearGun.js'

const plane = { x: 0, y: 100, z: 0, yaw: 0, pitch: 0, speed: 0, alive: true, airborne: true }
const size = { length: 4, height: 2, width: 2 }
const target = (x, z, bulletShare = 1) => ({ x, y: 0, z, size, alive: true, bulletShare, health: 0, takeHit(damage) {
  this.health += damage
} })
const fly = (gun, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) gun.update(1 / 60)
}

test('Mitracić fires at the nearest target behind or beside the plane, not one ahead or out of reach', () => {
  const behind = target(-150, 0), beside = target(0, 250), ahead = target(120, 0), far = target(-rearGun.reach - 10, 0)
  const gun = new RearGun(plane, [ahead, far, beside, behind], () => .5)
  fly(gun, 2.9)
  assert.equal(gun.shots, Math.ceil(2.9 / rearGun.interval), 'a burst every interval')
  assert.ok(behind.health > 0, 'the nearest one out of the nose\'s way')
  assert.equal(ahead.health + far.health + beside.health, 0)
})

test('his bullets do not hurt a tank, and he holds fire on the ground', () => {
  const tank = target(-100, 0, 0), gun = new RearGun(plane, [tank], () => .5)
  fly(gun, 1)
  assert.equal(gun.shots, 1)
  assert.equal(tank.health, 0)
  const landed = new RearGun({ ...plane, airborne: false }, [target(-100, 0)], () => .5)
  landed.update(5)
  assert.equal(landed.shots, 0)
})
