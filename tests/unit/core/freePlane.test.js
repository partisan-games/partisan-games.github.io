import { test } from 'node:test'
import assert from 'node:assert/strict'
import FreePlane, { potezHandling } from '/core/gameplay/bodies/aircraft/FreePlane.js'

const size = { length: 7, height: 3, width: 9 }
const fly = (plane, seconds, dt = 1 / 60) => {
  for (let t = 0; t < seconds; t += dt) plane.update(dt)
}

test('at full throttle a plane flying level gathers speed up to its top speed and holds its height', () => {
  const plane = new FreePlane({ size, y: 500, speed: 40, throttle: 1 })
  plane.aim = { yaw: 0, pitch: 0 }
  fly(plane, 60)
  assert.ok(Math.abs(plane.speed - potezHandling.top) < 1, `speed ${plane.speed}`)
  assert.ok(Math.abs(plane.y - 500) < 5, `height ${plane.y}`)
})

test('a plane turns to an aim on its left by banking left, and levels its wings once it flies there', () => {
  const plane = new FreePlane({ size, y: 500 })
  plane.aim = { yaw: Math.PI / 2, pitch: 0 }
  fly(plane, 1)
  assert.ok(plane.roll > .5, `banked left: ${plane.roll}`)
  fly(plane, 20)
  assert.ok(Math.abs(plane.yaw - Math.PI / 2) < .05, `heading ${plane.yaw}`)
  assert.ok(Math.abs(plane.roll) < .1, `wings level: ${plane.roll}`)
})

test('a plane told to bank by hand turns that way, whatever its aim', () => {
  const plane = new FreePlane({ size, y: 500 })
  plane.aim = { yaw: 0, pitch: 0 }
  plane.banking = -1
  fly(plane, 3)
  assert.ok(plane.roll < -1, `banked right: ${plane.roll}`)
  assert.ok(plane.yaw < -.3, `turned right: ${plane.yaw}`)
})

test('climbing steeply a plane loses its speed and stalls: its nose drops, it sinks, and diving it flies again', () => {
  const plane = new FreePlane({ size, y: 800, throttle: 0 })
  plane.aim = { yaw: 0, pitch: 1.2 }
  for (let t = 0; t < 10 && !plane.stalled; t += 1 / 60) plane.update(1 / 60)
  assert.ok(plane.stalled, `stalled at ${plane.speed} m/s`)
  fly(plane, 2)
  assert.ok(plane.pitch < 0, `nose down: ${plane.pitch}`)
  assert.ok(plane.sink > 0, 'it sinks for want of lift')
  plane.aim = { yaw: 0, pitch: -.3 }
  plane.throttle = 1
  fly(plane, 10)
  assert.ok(!plane.stalled && plane.alive, `flies again at ${plane.speed} m/s`)
})

test('a plane that meets the ground is wrecked where it lies', () => {
  const plane = new FreePlane({ size, y: 40, groundAt: () => 10 })
  plane.aim = { yaw: 0, pitch: -1 }
  fly(plane, 10)
  assert.equal(plane.dead, true)
  assert.equal(plane.airborne, false)
  assert.equal(plane.y, 10, 'its wheels on the ground, as its model stands')
})

test('shot down, a plane falls nose first to the ground', () => {
  const plane = new FreePlane({ size, y: 300 })
  plane.takeHit(plane.health.maximum)
  fly(plane, 2)
  assert.ok(plane.pitch < -.5, `nose down: ${plane.pitch}`)
  fly(plane, 30)
  assert.equal(plane.airborne, false)
})

test('on the ground, the throttle open, a plane rolls on and lifts off only when told to climb', () => {
  const plane = new FreePlane({ size, airborne: false })
  assert.ok(plane.parked && plane.pitch > 0, 'it stands nose up on its tail wheel')
  plane.aim = { yaw: 0, pitch: 0 }
  plane.throttling = 1
  fly(plane, 20)
  assert.ok(!plane.airborne && plane.speed > potezHandling.stall * potezHandling.liftOff, 'fast, but kept down')
  assert.equal(plane.y, 0, 'on its wheels')
  plane.aim.pitch = .2
  fly(plane, 5)
  assert.ok(plane.airborne && plane.alive && plane.y > 20, `off the ground: ${plane.y}`)
})

test('touching the ground gently a plane lands and rolls to a stop; coming down hard it crashes', () => {
  const landing = new FreePlane({ size, y: 1.2, speed: 30, throttle: 0, pitch: -.03 })
  landing.aim = { yaw: 0, pitch: -.03 }
  fly(landing, 2)
  assert.ok(!landing.airborne && landing.alive, 'landed')
  fly(landing, 40)
  assert.ok(landing.parked, `stopped: ${landing.speed}`)

  const diving = new FreePlane({ size, y: 30, speed: 40, pitch: -.4 })
  diving.aim = { yaw: 0, pitch: -.4 }
  fly(diving, 3)
  assert.ok(!diving.alive, 'crashed')
})

test('a bomb let go keeps the plane\'s speed as it falls, bursts once ahead on the ground, and the next waits its turn', () => {
  const bursts = []
  const plane = new FreePlane({ size, y: 150, speed: 50, throttle: .8, bombs: 2, bombInterval: 1.5, onBurst: point => bursts.push(point) })
  plane.aim = { yaw: 0, pitch: 0 }
  assert.ok(plane.dropBomb(), 'the first goes')
  assert.equal(plane.dropBomb(), false, 'the second waits')
  fly(plane, 8)
  assert.equal(bursts.length, 1)
  assert.ok(bursts[0].x > 200 && bursts[0].x < 350, `ahead, under its way: ${bursts[0].x}`)
  assert.ok(Math.abs(bursts[0].y) < .01, 'on the ground')
  assert.ok(plane.dropBomb() && plane.bombsLeft === 0, 'the last one')
  assert.equal(plane.dropBomb(), false, 'none left')

  const parked = new FreePlane({ size, airborne: false, bombs: 1 })
  assert.equal(parked.dropBomb(), false, 'not on the ground')
})

test('hit hard, a plane\'s engine loses power and it flies slower at full throttle', () => {
  const whole = new FreePlane({ size, y: 500, throttle: 1, health: 300 })
  const hit = new FreePlane({ size, y: 500, throttle: 1, health: 300 })
  hit.takeHit(200)
  for (const plane of [whole, hit]) {
    plane.aim = { yaw: 0, pitch: 0 }
    fly(plane, 60)
  }
  assert.ok(hit.alive && hit.speed < whole.speed * .85, `${hit.speed} against ${whole.speed}`)
})

test('a bomb leaves from the plane\'s body, above its wheels, not from under them', () => {
  const plane = new FreePlane({ size, y: 100, bombs: 1 })
  plane.dropBomb()
  const [bomb] = plane.bombs.projectiles
  assert.ok(bomb.y > plane.y && bomb.y < plane.y + size.height, `from its body: ${bomb.y}`)
})
