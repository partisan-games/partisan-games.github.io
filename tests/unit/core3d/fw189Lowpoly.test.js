import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, Texture, TextureLoader, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { wearMarkings } from '/core3d/markings.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { aircraft } from '/core3d/actor/aircraft/ww2Aircraft.js'

const originalFile = 'aircraft/focke-wulf-fw-189/model.glb'
const lowpolyFile = 'aircraft/focke-wulf-fw-189-lowpoly/model.glb'
const load = async file => {
  const raw = await readFile('assets/models/' + file)
  return (await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), '')).scene
}

test('Fw 189 lowpoly fits its source, keeps two original propellers and stays below 1000 triangles with markings', async t => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const original = await load(originalFile), light = await load(lowpolyFile)
  for (const name of ['propeller-1', 'propeller-2']) {
    const old = original.getObjectByName(name), made = light.getObjectByName(name)
    assert.ok(old && made)
    assert.deepEqual(made.position.toArray(), old.position.toArray())
    const a = old.geometry.attributes.position, b = made.geometry.attributes.position
    const points = attribute => Array.from({ length: attribute.count }, (_, i) => new Vector3().fromBufferAttribute(attribute, i))
    // Draco may permute vertices; compare positions independently of its order. The source's stray spikes, sticking
    // out of the hub beside the blades, are gone, as they swung about while the propeller turned (owner, 2026-12-20).
    const source = points(a), madePoints = points(b)
    assert.ok(madePoints.length > source.length * .9, `${name} keeps its blades and hub`)
    for (const point of madePoints) assert.ok(source.some(other => other.distanceTo(point) < .001), `${name} is of its source`)
    assert.ok(madePoints.every(point => Math.abs(point.x) <= 2.1), `${name} has no stray spike`)
  }
  const oldSize = new Box3().setFromObject(original, true).getSize(new Vector3())
  const newSize = new Box3().setFromObject(light, true).getSize(new Vector3())
  for (const axis of ['x', 'y', 'z']) assert.ok(Math.abs(newSize[axis] / oldSize[axis] - 1) < .005, axis)
  const marks = wearMarkings(light, lowpolyFile, 'luftwaffe')
  assert.equal(marks.length, 4)
  assert.ok(marks.every(mark => mark.geometry.attributes.position.count > 0))
  let triangles = 0
  light.traverse(part => {
    if (part.isMesh) triangles += (part.geometry.index ?? part.geometry.attributes.position).count / 3
  })
  assert.ok(triangles < 1000, `${triangles} includes all four crosses`)
  const glass = []
  light.traverse(part => {
    if (part.isMesh && part.material.name === 'glass') glass.push(part)
  })
  assert.ok(glass.length && glass.every(part => part.geometry.attributes.position.count > 0), 'the observation cabin stays glazed')
})

test('the optional Fw 189 camouflage shares one atlas and leaves the plain model and propellers intact', async t => {
  t.mock.method(TextureLoader.prototype, 'load', (url, ready) => {
    const texture = new Texture({ width: 512, height: 512, src: url })
    queueMicrotask(() => ready?.(texture))
    return texture
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const plane = aircraft['fw-189-lowpoly']
  const plain = plane.description.model
  const camouflage = plane.looks.find(look => look.name === 'Kamuflaža').value.model
  assert.equal(camouflage.file, plain.file, 'one geometry file for both appearances')
  await requestModels([plain, camouflage])
  const a = loadedModel(plain), b = loadedModel(camouflage)
  const material = (root, name) => {
    let found
    root.traverse(part => {
      if (part.isMesh && part.material.name === name) found ??= part.material
    })
    return found
  }
  assert.equal(material(a, 'paint').map, null)
  assert.equal(material(a, 'glass').map, null)
  assert.ok(material(b, 'paint').map.image.src.endsWith('/camouflage.webp'))
  assert.equal(material(b, 'paint').map.source, material(b, 'glass').map.source, 'one decoded image')
  assert.deepEqual(material(b, 'paint').color.toArray(), [1, 1, 1])
  assert.equal(material(b, 'under').map, null, 'the underside keeps its plain material')
  for (const name of ['propeller-1', 'propeller-2']) {
    assert.deepEqual(a.getObjectByName(name).position.toArray(), b.getObjectByName(name).position.toArray())
    assert.equal(a.getObjectByName(name).geometry.attributes.position.count,
      b.getObjectByName(name).geometry.attributes.position.count)
  }
})
