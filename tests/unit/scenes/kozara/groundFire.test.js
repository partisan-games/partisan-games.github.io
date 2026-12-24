import { test } from 'node:test'
import assert from 'node:assert/strict'
import GroundFire, { groundFire } from '/scenes/kozara/groundFire.js'

const plane = over => ({ x: 0, y: over, z: 0, yaw: 0, pitch: 0, speed: 0, size: { length: 7, height: 3, width: 9 }, alive: true,
  airborne: true, hits: 0, takeHit() {
    this.hits++
  } })
const shooter = { x: 0, y: 0, z: 0, alive: true }

test('the ground fires at a plane within reach, every so often, and not at one out of reach or landed', () => {
  const low = plane(50), fire = new GroundFire([shooter], low, { random: () => .5 })
  for (let i = 0; i < 360; i++) fire.update(1 / 60)
  assert.equal(fire.shots, Math.ceil(6 / groundFire.interval), 'a burst every interval')
  assert.equal(low.hits, fire.shots, 'each round, flying true, meets the plane')

  const high = plane(groundFire.reach + 10), far = new GroundFire([shooter], high, { random: () => 0 })
  far.update(10)
  assert.equal(far.shots, 0)
  const landed = Object.assign(plane(2), { airborne: false }), still = new GroundFire([shooter], landed, { random: () => 0 })
  still.update(10)
  assert.equal(still.shots, 0)
})

test('each burst from the ground is told, to be heard where it is fired from', () => {
  const heard = []
  const fire = new GroundFire([shooter], plane(50), { random: () => 0, onShot: from => heard.push(from) })
  fire.update(groundFire.interval)
  assert.deepEqual(heard, [shooter])
})

test('a shooter fires only at a plane within its arc and once its gun is laid', () => {
  const facing = { ...shooter, yaw: 0 }
  const ahead = Object.assign(plane(50), { x: 200 }), behind = Object.assign(plane(50), { x: -200 })
  const arc = { ...groundFire, arc: Math.PI / 4 }
  const front = new GroundFire([facing], ahead, { random: () => 0, fire: arc })
  front.update(groundFire.interval)
  assert.equal(front.shots, 1, 'ahead of it')
  const back = new GroundFire([facing], behind, { random: () => 0, fire: arc })
  back.update(groundFire.interval)
  assert.equal(back.shots, 0, 'not behind it')
  let laid = false
  const turret = new GroundFire([shooter], ahead, { random: () => 0, ready: () => laid })
  turret.update(groundFire.interval)
  assert.equal(turret.shots, 0, 'not before its gun is laid')
  laid = true
  turret.update(.01)
  assert.equal(turret.shots, 1, 'at once when it is')
})
