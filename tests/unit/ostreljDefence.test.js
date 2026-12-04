import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defence, nextSpeed, stretchAt } from '/scenes/ostrelj/defence.js'

const dt = 1 / 30

/** Runs the train from `travel` at `speed` for `seconds` towards `stops`, giving where it ends and how fast. */
const run = (seconds, stops = [], from = 0, at = 0) => {
  let travel = from, speed = at
  for (let t = 0; t < seconds; t += dt) {
    speed = nextSpeed(speed, travel, dt, stops)
    travel += speed * dt
  }
  return { travel, speed }
}

test('the train gathers speed to its stretch\'s and slows up the plateau', () => {
  assert.equal(run(20).speed, stretchAt(0).speed)
  const climbing = run(30, [], 430, 9)
  assert.equal(climbing.speed, stretchAt(430).speed)
})

test('the train stands at a stop down the line and not past it', () => {
  const { at } = defence.water
  const { travel, speed } = run(120, [at], at - 200, 6)
  assert.equal(speed, 0)
  assert.ok(travel <= at && travel > at - 2, `stood at ${travel.toFixed(1)}`)
})
