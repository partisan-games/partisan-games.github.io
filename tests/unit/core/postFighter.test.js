import test from 'node:test'
import assert from 'node:assert/strict'
import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import PostFighter, { holdingFire } from '/core/gameplay/controllers/PostFighter.js'

const post = (kind, options = {}) => {
  const state = { danger: false }
  const body = new SideSoldier({ kind: sideSoldiers[kind], role: kind, x: 4, y: 0, yaw: 0 })
  const fighter = new PostFighter(body, { danger: () => state.danger, ...options })
  return { body, fighter, alarm: on => Object.assign(state, { danger: on }) }
}

test('a soldier at his post fires straight ahead while in danger and stands by after it', () => {
  const { body, fighter, alarm } = post('lmg')
  fighter.update()
  assert.equal(body.state, 'idle')
  alarm(true)
  fighter.update()
  assert.equal(body.state, 'attack')
  assert.deepEqual(body.aimPoint, { x: 4 + holdingFire.ahead, y: 0 })
  alarm(false)
  fighter.update()
  assert.equal(body.state, 'idle')
})

test('a loader works in calm and waits in danger', () => {
  const { body, fighter, alarm } = post('loader', { calm: 'special', alarm: 'idle' })
  fighter.update()
  assert.equal(body.state, 'special')
  alarm(true)
  fighter.update()
  assert.equal(body.state, 'idle')
})

test('the fallen hold no post', () => {
  const { body, fighter, alarm } = post('lmg')
  body.setState('dead')
  alarm(true)
  fighter.update()
  assert.equal(body.state, 'dead')
  assert.equal(body.aimPoint, null)
})
