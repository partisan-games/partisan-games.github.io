import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/** Train, once the models of every car are loaded from their files. */
async function loadedTrain(t) {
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
  return Train
}

test('the BR 52 leads its train, its tender behind it and the wagons behind that', async t => {
  const Train = await loadedTrain(t)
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

test('the narrow-gauge engine carries a red star on its smokebox door, ahead, as part of the engine', async t => {
  const Train = await loadedTrain(t)
  const train = new Train(['narrow-locomotive', 'narrow-flatcar'])
  train.mesh.updateMatrixWorld(true)
  const [engine] = train.mesh.children
  assert.equal(train.mesh.children.length, 2, 'one child for each car')
  let star
  engine.traverse(part => {
    if (part.geometry?.type === 'ShapeGeometry') star = part
  })
  const box = new THREE.Box3().setFromObject(engine, true)
  const at = star.getWorldPosition(new THREE.Vector3())
  assert.ok(Math.abs(at.x - (box.min.x + box.max.x) / 2) < .01, 'in the middle of its width')
  assert.ok(at.z > box.min.z && at.z < box.min.z + .5, 'at its front')
  assert.ok(at.y - box.min.y > 1.2 && at.y - box.min.y < 2.2, 'on the boiler')
  assert.ok(new THREE.Vector3(0, 0, 1).transformDirection(star.matrixWorld).z < -.99, 'facing ahead')
  assert.ok(Math.abs(new THREE.Box3().setFromObject(star).getSize(new THREE.Vector3()).y - .54) < .02, 'about half a metre tall, as on the photograph')
})
