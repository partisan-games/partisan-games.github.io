import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import originals from '../../../data/pixelArt.json' with { type: 'json' }

test('every model of pixel art keeps its other look, pixel art or original, so the catalogue can show it (Osnovna)', () => {
  const missing = [...Object.entries(originals.original), ...Object.entries(originals.pixelArt)].flatMap(([worn, other]) =>
    [worn, ...(typeof other === 'string' ? [other] : Object.values(other))]
      .filter(path => !existsSync(new URL(`../../../assets/${path}`, import.meta.url))))
  assert.deepEqual(missing, [])
})

test('a model\'s other look is pictures on its own geometry, not a second model file', () => {
  const models = [...Object.entries(originals.original), ...Object.entries(originals.pixelArt)]
    .filter(([worn, other]) => worn.endsWith('.glb') && typeof other === 'string')
  assert.deepEqual(models, [])
})

test('each picture of a model\'s other look names a material of that model, or the catalogue would leave it unworn', () => {
  const unknown = [...Object.entries(originals.original), ...Object.entries(originals.pixelArt)]
    .filter(([, other]) => typeof other !== 'string').flatMap(([worn, other]) => {
      const bytes = readFileSync(new URL(`../../../assets/${worn}`, import.meta.url))
      const names = new Set(JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12))).materials.map(({ name }) => name))
      return Object.keys(other).filter(name => !names.has(name)).map(name => `${worn}: ${name}`)
    })
  assert.deepEqual(unknown, [])
})
