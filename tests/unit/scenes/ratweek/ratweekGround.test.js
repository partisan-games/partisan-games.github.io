import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { guns } from '/core3d/actor/derived/ww2Guns.js'
import GameClock from '/core/runtime/GameClock.js'
import Warplane from '/core/gameplay/bodies/aircraft/Warplane.js'
import { createLandmark } from '/scenes/ratweek/utils.js'

test('a Flakvierling stands out, twice its size in a ring of sandbags, and wears the bomber down without downing it at once', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  await requestModels([guns['flakvierling-38'].model])
  t.mock.method(Math, 'random', () => .5)
  const clock = new GameClock()
  const plane = new Warplane({ clock, groundAt: () => 0 })
  plane.x = plane.z = 0
  const { body, model } = createLandmark({ kind: 'flak', u: 0, x: 0, turn: 0 }, { clock, targets: [plane] })
  Object.assign(body, { x: 30, z: -60 })

  const height = object => new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3()).y
  const [gun, ring] = model.mesh.children
  assert.ok(Math.abs(height(gun) - 2 * height(loadedModel(guns['flakvierling-38'].model))) < .01, 'twice its size')
  assert.ok(new THREE.Box3().setFromObject(ring).getSize(new THREE.Vector3()).x > 10, 'its sandbags round it')

  const step = () => {
    clock.advance(1 / 30)
    body.update(1 / 30)
    model.update(1 / 30, 0)
  }
  // it turns on its mount to the plane before it fires
  step()
  assert.equal(body.shotsFired, 0, 'not before it is laid')
  for (let i = 0; i < 30 * 20 && !body.shotsFired; i++) step()
  assert.ok(body.shotsFired > 0, 'once laid on the plane')
  const full = plane.health.current
  for (let i = 0; i < 90; i++) step()
  assert.ok(plane.health.current < full, 'it hits the bomber overhead')
  assert.ok(plane.alive, 'which lives through three seconds of its fire')
})
