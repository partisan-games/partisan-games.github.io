import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import makeWarplane from '/core3d/actor/aircraft/makeWarplane.js'
import GameClock from '/core/runtime/GameClock.js'
import { planes } from '/scenes/ratweek/startScreen.js'

test('every gun of a Ratweek plane fires from on its model, not from the air above it', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  for (const { id: name } of planes) {
    const { models, description } = await import(`/core3d/aircraft/derived/${name}.js`)
    await requestModels(models)
    const { body, model } = makeWarplane(description, { clock: new GameClock() })
    model.place()
    model.mesh.updateMatrixWorld(true)
    const outline = new THREE.Box3().setFromObject(model.mesh)
    for (const { ahead, above } of description.turrets) {
      const gun = body.ahead(ahead * body.size.length, above * body.size.height)
      assert.ok(outline.containsPoint(new THREE.Vector3(gun.x, gun.y, gun.z)), `${name}: a gun at ${JSON.stringify(gun)}`)
    }
  }
})
