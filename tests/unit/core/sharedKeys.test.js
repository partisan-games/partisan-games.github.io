import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sharedKeys } from '/core/io/sharedKeys.js'
import { leftPlayerKeys, rightPlayerKeys } from '/core/io/keys.js'

test('two players at one keyboard each read only their own keys', () => {
  const pressed = {}
  const keyboard = { pressed, isDown: ({ codes }) => codes.some(code => pressed[code]) }
  const left = sharedKeys(keyboard, leftPlayerKeys), right = sharedKeys(keyboard, rightPlayerKeys)
  pressed.KeyW = pressed.Space = true
  assert.deepEqual([left.up, left.attack, right.up, right.attack], [true, true, false, false])
  pressed.ShiftRight = true
  assert.deepEqual([left.special, right.special], [false, true])
  assert.equal(right.keyboard, keyboard, 'a key read by its code reads the same keyboard')
})
