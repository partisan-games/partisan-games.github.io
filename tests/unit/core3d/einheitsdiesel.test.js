import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, Quaternion, Texture, TextureLoader, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { vehicles, descriptionOf } from '/core3d/actor/derived/ww2Vehicles.js'
import { requestModels, loadedModel } from '/core3d/assets/models.js'
import { createPageElements } from '../helpers/dom.js'

test('the lighter Einheitsdiesel retains its size and all six working wheels', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    assert.ok(bytes.length < 110000, 'compressed vehicle stays under its download budget')
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { model } = vehicles.einheitsdiesel
  const { vehicles: stories } = await import('/catalog/stories/vehicles3d.js')
  assert.equal(stories.find(story => story.id === model.catalogId).model, model)
  await requestModels([model])
  const mesh = loadedModel(model)
  const size = new Box3().setFromObject(mesh, true).getSize(new Vector3())
  assert.ok(Math.abs(size.y - 2.22) < .001)
  const wheels = []
  let triangles = 0
  mesh.traverse(part => {
    if (part.name.startsWith('wheel-') && part.userData.radius) wheels.push(part)
    if (part.isMesh) triangles += (part.geometry.index ?? part.geometry.attributes.position).count / 3
  })
  assert.equal(wheels.length, 6)
  assert.ok(triangles < 10000)
  const original = wheels.map(part => ({ position: part.position.clone(), radius: part.userData.radius }))
  const body = { x: 0, z: 0, yaw: 0, health: { current: 1, maximum: 1 } }
  const motion = descriptionOf('einheitsdiesel').partMotion(mesh, body)
  body.x = .5
  motion.update()
  for (const [index, wheel] of wheels.entries()) {
    assert.ok(wheel.quaternion.angleTo(new Quaternion()) > .01, `${wheel.name} rolls`)
    assert.ok(wheel.position.distanceTo(original[index].position) < 1e-9, `${wheel.name} keeps its axle position`)
    assert.equal(wheel.userData.radius, original[index].radius)
  }
  motion.dispose()
})
