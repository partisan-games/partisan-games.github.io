import { test } from 'node:test'
import assert from 'node:assert/strict'
import { flightInPlace } from '/catalog/stories/helpers.js'
import Fighter from '/core/gameplay/bodies/aircraft/Fighter.js'
import GameClock from '/core/runtime/GameClock.js'

/** A catalogue stage with nothing but its updates. */
const stageOf = () => {
  const objects = []
  return { add: (...added) => objects.push(...added), addBehind: (...added) => objects.unshift(...added),
    update: dt => objects.forEach(object => object.update(dt)) }
}

test('a plane flying on in place shows still to the model drawn after it, frames long or short', () => {
  const stage = stageOf()
  const body = new Fighter({ x: 10, y: 20, clock: new GameClock() })
  body.steer(15, 0)
  body.setState('idle')
  const seen = []
  stage.add(body, { update: () => seen.push(body.x) })
  flightInPlace(stage, body)
  for (let i = 0; i < 30; i++) stage.update(i % 2 ? 1 / 20 : 1 / 60)
  const shown = seen.slice(1)
  assert.ok(Math.max(...shown) - Math.min(...shown) < 1e-6, `it shakes by ${Math.max(...shown) - Math.min(...shown)} m`)
})

test('a plane in the catalogue flies on in place at rest and across the stage as it moves', () => {
  const stage = stageOf()
  const body = new Fighter({ x: 10, y: 20, clock: new GameClock() })
  stage.add(body)
  flightInPlace(stage, body)
  body.steer(15, 0)
  body.setState('idle')
  for (let i = 0; i < 30; i++) stage.update(1 / 30)
  assert.ok(Math.abs(body.x - 10) < 1, `at rest it stays, at ${body.x}`)
  body.setState('move')
  for (let i = 0; i < 30; i++) stage.update(1 / 30)
  assert.ok(body.x > 20, `moving, it flies on, to ${body.x}`)
})

test('a plane whose game moves the world past it flies on its way only in the states it is given', () => {
  const stage = stageOf()
  const body = { x: 0, z: 0, yaw: Math.PI / 2, state: 'idle', update() {} }
  flightInPlace(stage, body, { move: () => 10 })
  stage.update(1)
  assert.deepEqual({ x: body.x, z: body.z }, { x: 0, z: 0 })
  body.state = 'move'
  stage.update(1)
  assert.ok(Math.abs(body.x) < 1e-9 && Math.abs(body.z + 10) < 1e-9, 'into the screen, along -z')
})
