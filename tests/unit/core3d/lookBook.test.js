import { test } from 'node:test'
import assert from 'node:assert/strict'
import { figureOf, lookBook } from '/core3d/actor/looks/lookBook.js'
import { workerFace } from '/core3d/actor/derived/ww2/partisanLooks.js'

test('a game gets a look of the book by name, and the default for a look or a choice no longer there', () => {
  assert.equal(figureOf('sava', 'snezna'), lookBook.sava.looks.find(({ id }) => id === 'snezna'))
  assert.equal(figureOf('sava', 'dropped'), lookBook.sava.looks[0])
  assert.equal(figureOf('sava'), lookBook.sava.looks[0])
  assert.deepEqual(figureOf('worker', 'teget', { face: 'dropped' }), figureOf('worker', 'teget', { face: 'osnovno' }))
  assert.throws(() => figureOf('nobody'), /nobody/)
})

test('a face of the book is worn over a look in place of its own', () => {
  const pixel = figureOf('worker', 'plava', { face: 'brka' })
  assert.equal(pixel.pixelMaps[workerFace.slot], 'resistance-fighter/brka-pixel-art/face.webp')
  assert.notEqual(pixel.dress, figureOf('worker', 'plava').dress)
  assert.equal(figureOf('worker', 'zelenkasti').outfit[workerFace.slot], workerFace.moustache)
  assert.equal(figureOf('worker', 'zelenkasti', { face: 'osnovno' }).outfit[workerFace.slot], undefined)
  const koca = figureOf('koca', 'strelac')
  assert.notEqual(figureOf('koca', 'strelac', { face: 'portret-1943' }).dress, koca.dress)
  assert.equal(figureOf('koca', 'strelac', { face: 'osnovno' }), koca)
})

test('every look of the book is a figure, with the gun it holds, if any, that a game can load', () => {
  for (const [character, { looks }] of Object.entries(lookBook))
    for (const { id, model, weapon } of looks) assert.ok(model?.file && (!weapon || weapon.model?.file), `${character} ${id}`)
})
