import { test } from 'node:test'
import assert from 'node:assert/strict'
import Potez from '/core/gameplay/bodies/aircraft/Potez.js'
import EscortPilot, { escortPilot } from '/core/gameplay/controllers/EscortPilot.js'
import Body from '/core/gameplay/bodies/Body.js'
import GameClock from '/core/runtime/GameClock.js'

const ceiling = 17

/** The same row of numbers from 0 to 1 on every run, so the pilot's choices, and the test, never change by chance. */
function seeded(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6D2B79F5) >>> 0
    let x = Math.imul(state ^ state >>> 15, 1 | state)
    x ^= x + Math.imul(x ^ x >>> 7, 61 | x)
    return ((x ^ x >>> 14) >>> 0) / 4294967296
  }
}

/** The plane flown by the computer in a view 60 m wide that moves on at its airspeed, against `fighters` and `ground`. */
function escort({ y = 10, fighters = [], ground = [] } = {}) {
  const clock = new GameClock()
  const bounds = { min: 0, max: 60 }
  const plane = new Potez({ x: 10, y, clock, bounds, ceiling })
  const pilot = new EscortPilot(plane, { fighters, ground: () => ground, random: seeded(1) })
  const live = (seconds, each = () => {}) => {
    for (let i = 0; i < seconds * 30; i++) {
      clock.advance(1 / 30)
      pilot.update(1 / 30)
      plane.update(1 / 30)
      const step = plane.airspeed / 30
      bounds.min += step
      bounds.max += step
      each()
    }
  }
  return { plane, bounds, live }
}

const enemy = (x, y, length = 9) => new Body({ x, y, size: { length, height: 2.5, width: 3 }, states: { idle: {}, dead: {} } })

test('on its own the plane roams the whole view, high and low, never under its floor nor above its ceiling', () => {
  const { plane, bounds, live } = escort()
  const shares = [], heights = []
  live(60, () => {
    shares.push((plane.x - bounds.min) / (bounds.max - bounds.min))
    heights.push(plane.y)
    assert.ok(plane.y >= escortPilot.floor - escortPilot.slack, `height ${plane.y}`)
  })
  assert.ok(Math.max(...shares) - Math.min(...shares) > .4, 'across the view')
  assert.ok(Math.max(...heights) - Math.min(...heights) > 4, 'up and down')
  assert.equal(plane.shotsFired, 0, 'it holds fire with no enemy plane')
})

test('it fights an enemy plane in view, firing at it ahead within reach, and not at a dead one', () => {
  const fighter = enemy(0, 0)
  const { plane, live } = escort({ fighters: [fighter] })
  Object.assign(fighter, { x: plane.x + 20, y: plane.y })
  live(1)
  assert.ok(plane.shotsFired > 0)
  fighter.setState('dead')
  const fired = plane.shotsFired
  live(1)
  assert.equal(plane.shotsFired, fired)
})

test('it bombs a ground target when its bomb will fall on it', () => {
  const target = enemy(0, 1, 6)
  const { plane, live } = escort({ ground: [target] })
  // where a bomb let go now lands, as the Potez flies on at its airspeed
  target.x = plane.x + 11
  live(.2)
  assert.equal(plane.bombsDropped, 1)
})
