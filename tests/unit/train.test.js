import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

test('the locomotive leads its train: its small leading wheels are at its end away from the wagons', async t => {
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
  const [locomotive, wagon] = train.mesh.children
  const at = name => locomotive.getObjectByName(name).getWorldPosition(new THREE.Vector3()).z
  // wheel-0 leads, wheel-3 is the last driving wheel
  assert.ok(at('wheel-0') < at('wheel-3'), 'the leading wheels in front')
  assert.ok(wagon.position.z > locomotive.position.z, 'the wagons behind')
})

test('a freight wagon is never an engine nor narrow-gauge, so a freight train has one locomotive and one gauge', async() => {
  const { railwayCars, wagons } = await import('/core3d/actor/derived/Train.js')
  assert.ok(wagons.length > 0)
  assert.ok(wagons.every(kind => !railwayCars[kind].engine && !railwayCars[kind].narrow))
})
