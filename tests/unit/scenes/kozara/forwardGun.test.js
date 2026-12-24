import { test } from 'node:test'
import assert from 'node:assert/strict'
import ForwardGun, { forwardGun } from '/scenes/kozara/forwardGun.js'

const size = { length: 4, height: 2, width: 2 }
const target = (x, z, kind = 'truck') => ({ x, y: 0, z, size, alive: true, kind, bulletShare: kind === 'lightTank' ? 0 : 1, hits: 0,
  hitsTaken: 0, takeHit(damage) {
    this.hits++
    if (damage > 0) this.hitsTaken++
  } })
const plane = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, speed: 0, alive: true, airborne: true }
/** Holds the trigger for `seconds`, the rounds flying in steps a sixtieth of a second long. */
const hold = (gun, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) gun.update(1 / 60)
}

test('held, the pilot\'s gun fires along the nose, its rounds hitting what they meet within reach and nothing off it', () => {
  const ahead = target(100, 0), aside = target(0, -100), far = target(forwardGun.reach + 50, 0)
  const gun = new ForwardGun(plane, [aside, far, ahead], () => .5)
  gun.update(1)
  assert.equal(gun.shots, 0, 'not fired unheld')
  gun.firing = true
  hold(gun, 1.5)
  gun.firing = false
  hold(gun, 1)
  assert.equal(ahead.hits, gun.shots, 'each round flies into the one before the nose')
  assert.equal(gun.hits, gun.shots)
  assert.equal(aside.hits + far.hits, 0)
  assert.equal(gun.aimed().target, ahead, 'the one in the pilot\'s sight')
})

test('a round that bounces off armour does not trigger the confirmation', () => {
  const tank = target(100, 0, 'lightTank'), gun = new ForwardGun(plane, [tank], () => .5)
  gun.firing = true
  hold(gun, .5)
  assert.ok(tank.hits > 0)
  assert.equal(gun.hits, 0)
})
