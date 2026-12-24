import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let PausePolicy

before(async() => {
  createPageElements()
  PausePolicy = (await import('/core/PausePolicy.js')).default
})

/** A screen's orientation query that the test turns, and a game that counts its pauses and resumes. */
const setUp = () => {
  const upright = new EventTarget()
  upright.turn = matches => upright.dispatchEvent(Object.assign(new Event('change'), { matches }))
  const game = { paused: false, pauses: 0, resumes: 0 }
  const policy = new PausePolicy({
    upright,
    pause: () => {
      game.paused = true
      game.pauses++
    },
    paused: () => game.paused,
    resume: () => {
      game.paused = false
      game.resumes++
    },
  })
  return { upright, game, policy }
}

test('a game played sideways pauses when the phone is turned upright and goes on when it lies again', () => {
  const { upright, game, policy } = setUp()
  upright.turn(false)
  assert.equal(game.pauses, 0)
  upright.turn(true)
  assert.deepEqual([game.pauses, game.paused], [1, true])
  upright.turn(false)
  assert.deepEqual([game.resumes, game.paused], [1, false])
  policy.end()
  upright.turn(true)
  assert.equal(game.pauses, 1, 'an ended game is not paused')
})

test('a game the player paused himself waits for his Continue after the phone is turned', () => {
  const { upright, game, policy } = setUp()
  game.paused = true
  upright.turn(true)
  upright.turn(false)
  assert.deepEqual([game.pauses, game.resumes, game.paused], [0, 0, true])
  policy.end()
})
