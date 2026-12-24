import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { ImageBitmapLoader, Texture, TextureLoader } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { wearMarkings } from '/core3d/markings.js'
import { vehicles, descriptionOf } from '/core3d/actor/derived/ww2Vehicles.js'
import { requestModels, loadedModel } from '/core3d/assets/models.js'
import { createPageElements } from '../helpers/dom.js'

const file = 'tank/stug-iv-lowpoly/model.glb'
const raw = async name => readFile('assets/models/' + name)
const load = async data => (await new GLTFLoader().parseAsync(
  data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '')).scene
const textures = t => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(ImageBitmapLoader.prototype, 'load', (_url, ready) => {
    queueMicrotask(() => ready({ width: 256, height: 256 }))
    return {}
  })
}

test('StuG IV lowpoly stays below 10000 triangles with markings and keeps both animated belts', async t => {
  textures(t)
  const made = await load(await raw(file))
  for (const name of ['track-left', 'track-right'])
    assert.ok(made.getObjectByName(name)?.userData.linkPitch > 0, `${name} is an animated belt`)
  const marks = wearMarkings(made, file, 'wehrmacht')
  assert.equal(marks.length, 2, 'both side shields retain a cross')
  assert.ok(marks.every(mark => mark.geometry.attributes.position.count > 0))
  let count = 0
  made.traverse(part => {
    if (part.isMesh) count += (part.geometry.index ?? part.geometry.attributes.position).count / 3
  })
  assert.ok(count < 10000, `${count} includes markings`)
})

test('the catalogued StuG IV lowpoly drives and turns with both belt textures scrolling independently', async t => {
  createPageElements()
  textures(t)
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => ({
    scene: await load(await readFile(decodeURI(url.slice(1)))), animations: [],
  }))
  const { model } = vehicles['stug-iv-lowpoly']
  const { vehicles: stories } = await import('/catalog/stories/vehicles3d.js')
  const story = stories.find(entry => entry.id === model.catalogId)
  assert.equal(story.model, model)
  assert.equal(model.file, file)
  assert.equal(descriptionOf('stug-iv-lowpoly').model, model)
  await requestModels([model])
  const mesh = loadedModel(model)
  const body = { x: 0, z: 0, yaw: 0, health: { current: 1, maximum: 1 } }
  const motion = descriptionOf('stug-iv-lowpoly').partMotion(mesh, body)
  const offsets = () => ['track-left', 'track-right'].map(name => mesh.getObjectByName(name).material.map.offset.x)
  body.x = .5
  motion.update()
  const [left, right] = offsets()
  assert.ok(left > 0 && Math.abs(left - right) < 1e-9, 'equal travel along a straight line')
  body.yaw = .02
  motion.update()
  const [turnLeft, turnRight] = offsets()
  assert.ok(turnRight - right > turnLeft - left, 'the outer belt travels farther in a turn')
  motion.dispose()
})
