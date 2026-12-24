import test from 'node:test'
import assert from 'node:assert/strict'
import { variants, workerCaps, workerCapSlot } from '/core3d/actor/derived/ww2/partisanLooks.js'

test('the worker\'s variations wear their caps from the cap\'s own looks', () => {
  assert.equal(variants.teget.outfit[workerCapSlot], workerCaps.crna.swatch)
  assert.equal(variants.plava.pixelMaps[workerCapSlot], workerCaps['pixel-art'].pixel)
  assert.equal(variants.smedja.pixelMaps[workerCapSlot], workerCaps['pixel-prazna'].pixel)
  assert.equal(variants.ciglasti.outfit[workerCapSlot], undefined, 'his own cap')
})
