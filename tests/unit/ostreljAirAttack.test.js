import { test } from 'node:test'
import assert from 'node:assert/strict'
import Interceptor, { interceptor } from '/core/gameplay/bodies/aircraft/Interceptor.js'
import Body from '/core/gameplay/bodies/Body.js'
import GameClock from '/core/runtime/GameClock.js'
import StrafedTarget from '/core/gameplay/bodies/aircraft/StrafedTarget.js'
import { airAttack } from '/scenes/ostrelj/AirAttack.js'

const step = 1 / 30
const trainSize = { length: 3, height: 3, width: 40 }

/** The plane coming in down the line at the train, which runs along -z at 8 m/s with four riders, on its own clock. */
function attack() {
  const clock = new GameClock()
  const riders = Array.from({ length: 4 }, () => new Body({ states: { idle: {}, dead: {} } }))
  let draws = 0
  const train = new StrafedTarget({ men: riders, share: airAttack.share, random: () => draws++ * .37 % 1 })
  train.place({ x: 0, y: 2, z: 0, size: trainSize })
  const plane = new Interceptor({ target: train, clock, x: airAttack.aside, y: airAttack.height, z: -airAttack.ahead,
    hitShare: airAttack.hitShare })
  const live = (seconds, each = () => {}) => {
    for (let i = 0; i < seconds / step; i++) {
      clock.advance(step)
      train.place({ x: 0, y: 2, z: train.z - 8 * step, size: trainSize })
      const shots = plane.shotsFired
      plane.update(step)
      each({ fired: plane.shotsFired > shots })
    }
  }
  return { plane, train, riders, live }
}

test('the plane crosses the line, fires only in its pass and comes round for pass after pass', () => {
  const { plane, train, live } = attack()
  let side = Math.sign(plane.x - train.x), crossings = 0, passes = 0, { state: was } = plane
  live(60, ({ fired }) => {
    if (fired) {
      assert.equal(plane.state, 'attack')
      assert.ok(Math.hypot(plane.x - train.x, plane.y - train.y, plane.z - train.z) <= interceptor.range)
    }
    const across = Math.sign(plane.x - train.x)
    if (across && across !== side) crossings++
    if (across) side = across
    const { state } = plane
    if (was === 'extend' && state === 'attack') passes++
    was = state
  })
  assert.ok(crossings >= 2, `crossed the line ${crossings} times`)
  assert.ok(passes >= 2, `came round ${passes} times`)
  assert.ok(train.hitsTaken > 0)
})

test('its rounds that strike the train fell riders, and a shot down plane falls silent to the ground', () => {
  const { plane, riders, live } = attack()
  live(30)
  assert.ok(riders.some(rider => rider.hitsTaken > 0))
  plane.takeHit(plane.health.maximum)
  const shots = plane.shotsFired
  live(10)
  assert.equal(plane.shotsFired, shots)
  assert.equal(plane.airborne, false)
})

test('the strafed train stands while a rider lives', () => {
  const riders = [new Body({ states: { idle: {}, dead: {} } })]
  const train = new StrafedTarget({ men: riders, share: 1, random: () => 0 })
  assert.equal(train.alive, true)
  train.takeHit(riders[0].health.maximum)
  assert.equal(train.dead, true)
})
