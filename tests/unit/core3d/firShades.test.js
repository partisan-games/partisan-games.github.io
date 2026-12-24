import test from 'node:test'
import assert from 'node:assert/strict'
import { firShades, shadeOf } from '/core3d/actor/nature/Tree.js'

const mid = ([low, high]) => (low + high) / 2

test('a fir in the middle of the shades keeps its own colours, darker and lighter ones darken and lighten it', () => {
  const { hue, lightness } = firShades
  const middle = shadeOf(mid(hue), mid(lightness))
  for (const channel of [middle.r, middle.g, middle.b]) assert.ok(Math.abs(channel - 1) < 1e-6)
  assert.ok(shadeOf(mid(hue), lightness[0]).g < 1)
  assert.ok(shadeOf(mid(hue), lightness[1]).g > 1)
})
