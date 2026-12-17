import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Texture, TextureLoader } from 'three'
import createHall from '/scenes/bihac/hall.js'

const context = new Proxy({}, { get: () => () => ({ width: 0 }), set: () => true })

test('the hall is ready only when every portrait and flag has its picture and final size', async t => {
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  const pending = []
  t.mock.method(TextureLoader.prototype, 'loadAsync', () => new Promise(resolve => {
    pending.push(resolve)
  }))
  const hall = createHall({ x: 0, z: 0 })
  let ready = false
  hall.ready.then(() => {
    ready = true
  })
  assert.equal(pending.length, 6)
  const picture = { width: 300, height: 500 }
  for (const resolve of pending.slice(0, -1)) resolve(new Texture(picture))
  await Promise.resolve()
  assert.equal(ready, false, 'one missing flag still holds the start')
  pending.at(-1)(new Texture(picture))
  await hall.ready
  const hung = hall.group.children.filter(mesh => mesh.material?.map?.image === picture)
  assert.equal(hung.length, 6)
  assert.ok(hung.every(mesh => Math.abs(mesh.scale.x / mesh.scale.y - .6) < 1e-9))
})

test('a missing hall picture reports a loading failure instead of starting with an empty hanging', async t => {
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  t.mock.method(TextureLoader.prototype, 'loadAsync', async url => {
    if (url.endsWith('flag-uk.webp')) throw new Error('missing flag')
    return new Texture({ width: 300, height: 500 })
  })
  const hall = createHall({ x: 0, z: 0 })
  await assert.rejects(hall.ready, /missing flag/)
})
