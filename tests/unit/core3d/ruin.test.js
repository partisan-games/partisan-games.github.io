import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { ruins } from '/core3d/actor/buildings/Ruin.js'

test('every ruin in reserve has its model in the project', () => {
  for (const { model } of Object.values(ruins))
    assert.ok(existsSync(new URL(`../../../assets/models/${model.file}`, import.meta.url)), model.file)
})
