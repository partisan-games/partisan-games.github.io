import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { spomenici } from '/core3d/actor/buildings/Spomenik.js'

test('every monument has its model and its concrete picture in the project', () => {
  for (const { model } of Object.values(spomenici)) {
    assert.ok(existsSync(new URL(`../../../assets/models/${model.file}`, import.meta.url)), model.file)
    assert.ok(existsSync(new URL(`../../../assets/images/textures/${model.texture}`, import.meta.url)), model.texture)
  }
})
