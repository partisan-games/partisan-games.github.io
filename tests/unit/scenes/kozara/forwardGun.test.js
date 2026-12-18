import { test } from 'node:test'
import assert from 'node:assert/strict'
import ForwardGun, { forwardGun } from '/scenes/kozara/forwardGun.js'

const target = (x, z, kind = 'truck') => {
  const hit = []
  return { x, y: 0, z, alive: true, kind, bulletShare: kind === 'lightTank' ? 0 : 1, hit, takeHit: damage => hit.push(damage) }
}
const plane = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, alive: true, airborne: true }

test('held, the pilot\'s gun hits what is before the nose and within reach, and nothing off it, out of reach or let go', () => {
  const ahead = target(100, 0), aside = target(0, -100), far = target(forwardGun.reach + 50, 0)
  const gun = new ForwardGun(plane, [aside, far, ahead], () => 0)
  gun.update(1)
  assert.equal(gun.shots, 0, 'not fired unheld')
  gun.firing = true
  for (let i = 0; i < 10; i++) gun.update(forwardGun.interval)
  assert.equal(gun.shots, 10)
  assert.equal(ahead.hit.length, 10)
  assert.equal(gun.hits, 10)
  assert.equal(aside.hit.length + far.hit.length, 0)
})

test('a round that bounces off armour does not trigger the confirmation', () => {
  const gun = new ForwardGun(plane, [target(100, 0, 'lightTank')], () => 0)
  gun.firing = true
  gun.update(1)
  assert.equal(gun.shots, 1)
  assert.equal(gun.hits, 0)
})
