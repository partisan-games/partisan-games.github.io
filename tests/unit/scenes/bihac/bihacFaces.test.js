import test from 'node:test'
import assert from 'node:assert/strict'
import { menComrades } from '/scenes/bihac/Main.js'
import { partisanModel } from '/core3d/actor/derived/ww2/Partisan.js'

test('the comrades of Koča\'s model in Bihać wear both of his faces before one comes again', () => {
  const dresses = menComrades(7).filter(({ model }) => model.file === partisanModel.file).map(({ dress }) => dress)
  assert.ok(dresses.length >= 2)
  assert.notEqual(dresses[0], dresses[1])
})
