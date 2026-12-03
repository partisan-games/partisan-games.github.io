import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

test('the BR 52 leads its train, its tender behind it and the wagons behind that', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: Train, models } = await import('/core3d/actor/derived/Train.js')
  await requestModels(models)
  const train = new Train()
  train.mesh.updateMatrixWorld(true)
  const [br52, wagon] = train.mesh.children
  const z = part => new THREE.Box3().setFromObject(br52.getObjectByName(part), true).getCenter(new THREE.Vector3()).z
  assert.ok(z('BR52_Material_0') < z('Tender_Material001_0'), 'its tender behind it')
  assert.ok(wagon.position.z > br52.position.z, 'the wagons behind')
  // it stands as wide as the track's loading gauge allows
  const size = new THREE.Box3().setFromObject(br52, true).getSize(new THREE.Vector3())
  assert.ok(Math.abs(size.x - 3.15) < .1, `${size.x} m wide`)
})

test('a freight wagon is never an engine nor narrow-gauge, so a freight train has one locomotive and one gauge', async() => {
  const { railwayCars, wagons } = await import('/core3d/actor/derived/Train.js')
  assert.ok(wagons.length > 0)
  assert.ok(wagons.every(kind => !railwayCars[kind].engine && !railwayCars[kind].narrow))
})
