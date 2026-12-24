import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { ImageBitmapLoader, Texture, TextureLoader } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { wearMarkings } from '/core3d/markings.js'
import aircraft from '/data/ww2Aircraft.json' with { type: 'json' }

const bytes = async file => readFile('assets/models/' + file)
const unpack = raw => {
  const length = raw.readUInt32LE(12)
  return { json: JSON.parse(raw.subarray(20, 20 + length)), bin: raw.subarray(28 + length) }
}
const triangles = json => json.meshes.reduce((sum, mesh) => sum + mesh.primitives.reduce((n, part) =>
  n + json.accessors[part.indices ?? part.attributes.POSITION].count / 3, 0), 0)

test('the only Do 17 uses the lowpoly body with working propellers, native images and NDH markings', async t => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(ImageBitmapLoader.prototype, 'load', (_url, ready) => {
    queueMicrotask(() => ready({ width: 64, height: 64 }))
    return {}
  })
  const made = aircraft['do-17']
  assert.equal(aircraft['do-17-lowpoly'], undefined)
  const newFile = made.file
  assert.equal(newFile, 'aircraft/dornier-do-17-lowpoly/model.glb')
  assert.equal(made.size, 4.15)
  assert.equal(made.markings, 'ndh')
  const newBytes = await bytes(newFile)
  const light = unpack(newBytes)
  assert.equal(triangles(light.json), 3039)
  assert.ok(newBytes.length < 105000)
  assert.equal(light.json.images.length, 1, 'one shared atlas')
  assert.equal(light.json.materials.length, 1)
  assert.equal(light.json.meshes.reduce((count, mesh) => count + mesh.primitives.length, 0), 3,
    'one draw for the body and one per rotating propeller')
  const load = async raw => (await new GLTFLoader().parseAsync(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), '')).scene
  const reduced = await load(newBytes)
  for (const name of ['propeller-1', 'propeller-2']) {
    const part = reduced.getObjectByName(name)
    assert.ok(part, name)
    let meshes = 0
    part.traverse(node => {
      if (node.isMesh) meshes++
    })
    assert.ok(meshes > 0, `${name} has its rotating geometry`)
  }
  const markings = wearMarkings(reduced, newFile, 'ndh')
  assert.ok(markings.length > 0)
  assert.ok(markings.every(mark => mark.geometry.attributes.position.count > 0))
})
