import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { rurals } from '/core3d/actor/buildings/Rural.js'

test('every village thing in reserve has its model in the project', () => {
  for (const { model } of Object.values(rurals))
    assert.ok(existsSync(new URL(`../../../assets/models/${model.file}`, import.meta.url)), model.file)
})
