import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { spomenici } from '/core3d/actor/buildings/Spomenik.js'

test('every monument has its model and its concrete picture in the project', () => {
  for (const { model } of Object.values(spomenici)) {
    assert.ok(existsSync(new URL(`../../assets/models/${model.file}`, import.meta.url)), model.file)
    assert.ok(existsSync(new URL(`../../assets/images/textures/${model.texture}`, import.meta.url)), model.texture)
  }
})

test('the monuments of the museum stand on the relief, far enough apart for a walk of 20 s at 2 m/s between any two', () => {
  const places = Object.values(spomenici).map(({ place }) => place)
  for (const [x, z] of places) assert.ok(Math.abs(x) <= 120 && Math.abs(z) <= 120, `${x}, ${z}`)
  for (const [i, [x, z]] of places.entries()) for (const [toX, toZ] of places.slice(i + 1))
    assert.ok(Math.hypot(toX - x, toZ - z) >= 40, `${x}, ${z} to ${toX}, ${toZ}`)
})
