import { test } from 'node:test'
import assert from 'node:assert/strict'
import Sentry, { watch, patrol } from '/core/gameplay/controllers/Sentry.js'
import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'

const body = (state = 'idle') => ({
  state,
  alive: true,
  x: 0,
  forward: 1,
  speed: 1,
  setState(name) {
    this.state = name
  },
  face(way) {
    this.forward = way
  },
})

/** The states the body is in, tenth of a second by tenth. */
const watched = (sentry, seconds) => Array.from({ length: seconds * 10 }, () => {
  sentry.update(.1)
  return sentry.body.state
})

test('a sentry stands at ease and walks its patrol in turn, each for a while within its bounds', () => {
  const sentry = new Sentry(body())
  const states = watched(sentry, 120)
  const runs = []
  for (const state of states)
    if (runs.at(-1)?.state === state) runs.at(-1).seconds += .1
    else runs.push({ state, seconds: .1 })

  assert.ok(runs.length > 10, 'it changes again and again')
  for (const { state, seconds } of runs.slice(0, -1))
    assert.ok(seconds >= watch[state].min - .15 && seconds <= watch[state].max + .15, `${state} for ${seconds} s`)
})

test('a sentry leaves alone a body that is firing or dead, and starts afresh when set back to patrol', () => {
  const sentry = new Sentry(body('attack'))
  assert.ok(watched(sentry, 30).every(state => state === 'attack'))

  sentry.body.state = 'move'
  assert.equal(watched(sentry, watch.move.min - .2).at(-1), 'move', 'a fresh while, not the one left over')

  sentry.body.alive = false
  sentry.body.state = 'idle'
  assert.ok(watched(sentry, 30).every(state => state === 'idle'))
})

test('on patrol a sentry walks its soldier to and fro within reach of his post', () => {
  const soldier = new SideSoldier({ kind: sideSoldiers.rifleman, x: 50, y: 1.28, yaw: Math.PI })
  const sentry = new Sentry(soldier, { random: () => 0 })
  soldier.setState('move')
  let seen = { min: 50, max: 50 }
  for (let i = 0; i < 30 * 20; i++) {
    soldier.update(1 / 30)
    sentry.update(1 / 30)
    if (soldier.state !== 'move') soldier.setState('move')
    seen = { min: Math.min(seen.min, soldier.x), max: Math.max(seen.max, soldier.x) }
  }
  assert.ok(seen.max - 50 <= patrol.range + .05 && 50 - seen.min <= patrol.range + .05, `${seen.min} ${seen.max}`)
  assert.ok(seen.max - seen.min > patrol.range, 'he walks both ways')
})
