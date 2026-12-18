import { test } from 'node:test'
import assert from 'node:assert/strict'
import { turnToward } from '/core/gameplay/angles.js'

test('a body turns toward its aim no farther than its step, the short way round, and stops on it', () => {
  assert.equal(turnToward(0, 1, .25), .25)
  assert.equal(turnToward(0, -1, .25), -.25)
  assert.equal(turnToward(0, .1, .25), .1, 'it does not turn past its aim')
  assert.ok(Math.abs(turnToward(3, -3, .1) - 3.1) < 1e-12, 'across ±π it turns the short way')
})
