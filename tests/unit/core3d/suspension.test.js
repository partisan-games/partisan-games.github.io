import { test } from 'node:test'
import assert from 'node:assert/strict'
import { suspensionLimit } from '/core3d/physics/suspension.js'

test('four wheel springs hold up a heavy armoured car, and a light car keeps the springs it had', () => {
  assert.ok(4 * suspensionLimit(8580) > 8580 * 9.81)
  assert.equal(suspensionLimit(800), 6000)
})
