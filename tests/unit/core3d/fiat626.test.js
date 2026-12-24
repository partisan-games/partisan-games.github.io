import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Texture, TextureLoader } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { createPageElements } from '../helpers/dom.js'
import { giveMaps, takeMaps } from '/catalog/untextured.js'

const load = async bytes => (await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')).scene

test('Fiat 626 detailed and basic looks share one geometry and one image for paint and tyres', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'loadAsync', async url => new Texture({ width: 512, height: 512, src: url }))
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => ({
    scene: await load(await readFile('.' + url)), animations: [],
  }))
  const record = vehicles['fiat-626'], basic = record.model, detailed = record.looks[0].model
  assert.equal(detailed.file, basic.file)
  const { vehicles: stories } = await import('/catalog/stories/vehicles3d.js')
  assert.equal(stories.find(story => story.id === basic.catalogId).model, basic)
  await requestModels([basic, detailed])
  const a = loadedModel(basic), b = loadedModel(detailed)
  const oldPaint = a.getObjectByName('paint'), paint = b.getObjectByName('paint'), tyre = b.getObjectByName('tyre')
  for (const name of ['position', 'normal', 'uv']) {
    const left = oldPaint.geometry.attributes[name].array, right = paint.geometry.attributes[name].array
    assert.ok(Buffer.from(left.buffer, left.byteOffset, left.byteLength)
      .equals(Buffer.from(right.buffer, right.byteOffset, right.byteLength)), `same ${name} data`)
  }
  assert.equal(oldPaint.material.map, null)
  assert.equal(oldPaint.material.vertexColors, true)
  assert.equal(paint.material.vertexColors, false, 'the atlas does not inherit the bare paint tint')
  const colors = oldPaint.geometry.attributes.color
  let glass = 0
  for (let i = 0; i < colors.count; i++)
    if (colors.getZ(i) > colors.getX(i) * 1.5 && colors.getZ(i) > colors.getY(i)) glass++
  assert.equal(glass, 0, 'the untextured windows use the body colour')
  assert.ok(paint.material.map.image.src.endsWith('/fiat-626/detail.webp'))
  assert.equal(paint.material.map.source, tyre.material.map.source, 'one decoded atlas shared by both materials')
  assert.deepEqual(paint.material.color.toArray(), [1, 1, 1])
  assert.deepEqual(tyre.material.color.toArray(), [1, 1, 1])
  const atlas = paint.material.map
  for (let turn = 0; turn < 2; turn++) {
    const taken = new Map()
    takeMaps(b, taken)
    assert.equal(paint.material.map, null)
    assert.equal(paint.material.vertexColors, true, 'taking off the atlas reveals vertex paint')
    giveMaps(taken)
    assert.equal(paint.material.map, atlas)
    assert.equal(paint.material.vertexColors, false, 'putting it back restores the untinted picture')
  }
  const materials = new Set()
  let triangles = 0
  a.traverse(part => {
    if (!part.isMesh) return
    materials.add(part.material)
    triangles += part.geometry.index.count / 3
  })
  assert.equal(materials.size, 2, 'coloured details add no material draws')
  assert.equal(triangles, 9289, 'painting leaves the mesh intact')
})
