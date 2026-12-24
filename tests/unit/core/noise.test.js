import { test } from 'node:test'
import assert from 'node:assert/strict'
import { meadowCover, noise, patches } from '/core/utils/noise.js'

test('noise is the same for the same place, between 0 and 1, and smooth', () => {
  assert.equal(noise(3.7, -12.2), noise(3.7, -12.2))
  const samples = Array.from({ length: 400 }, (_, i) => noise(i * .37 - 50, i * .91 - 80))
  assert.ok(samples.every(value => value >= 0 && value <= 1))
  assert.ok(Math.max(...samples) - Math.min(...samples) > .5, 'it varies')
  assert.ok(Math.abs(noise(5 - 1e-6, 2.5) - noise(5 + 1e-6, 2.5)) < 1e-4, 'no step across a lattice line')
  assert.ok(patches(120, -40, 60) >= 0 && patches(120, -40, 60) <= 1)
})

test('a meadow is partly dry and partly bare, never all of one', () => {
  for (const kind of [0, 1]) {
    const cover = Array.from({ length: 2000 }, (_, i) => meadowCover((i % 50) * 7, Math.floor(i / 50) * 7, kind))
    assert.ok(cover.every(value => value >= 0 && value <= 1))
    assert.ok(cover.some(value => value === 0) && cover.some(value => value > .5))
  }
})
