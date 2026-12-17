import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { airfieldThings } from '/core3d/actor/buildings/Airfield.js'

test('every airfield thing has its model in the project', () => {
  for (const { model } of Object.values(airfieldThings))
    assert.ok(existsSync(new URL(`../../../assets/models/${model.file}`, import.meta.url)), model.file)
})
