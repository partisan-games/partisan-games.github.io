import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from '../helpers/dom.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('a prisoner in the catalog, his face on the worker, crouches, rests and peers as in his level in any clothes, and gets up before he swings', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  // the camp's prisoners are faces of the worker, their clothes his variations
  const worker = ww2.find(({ id }) => id === 'radnik-3d')
  const faces = worker.lookOptions.find(({ id }) => id === 'face').choices
  assert.deepEqual(faces.map(({ name }) => name), ['Osnovno', 'Brka', 'Ilija', 'Petar', 'Jovan'])
  const clothes = worker.looks.find(({ id }) => id === 'zelenkasti')

  const objects = [], controllers = []
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh,
    controllers, session: { scope: { add() {} } } }
  const body = await worker.create(stage, 1, clothes.value, 'pipe', { face: faces[2].value })
  const [, view] = objects
  // Ilija keeps his separate face; his green shirt shares cloth with the other workers.
  const maps = new Map()
  view.mesh.traverse(part => {
    if (part.isSkinnedMesh) maps.set(part.material.name, part.material.map?.name)
  })
  assert.ok(maps.get('mat_12-27374460.jpg').endsWith('/prisoners-pixel-art/ilija.webp'))
  assert.ok(maps.get('mat_15-27374EA0.jpg').endsWith('/common-clothes/shirt-mask.webp'))
  assert.ok(maps.get('mat_9-27375500.jpg').endsWith('/common-clothes/trousers-mask.webp'))
  const shirt = view.mesh.getObjectsByProperty('isSkinnedMesh', true).find(part => part.material.name === 'mat_15-27374EA0.jpg')
  assert.equal(shirt.material.uniforms.workerClothTint.value.getHexString(), '5c6147')
  assert.equal(body.size.height, 1.8, 'of the worker\'s build, as a face changes only the face')
  assert.equal(view.mesh.scale.y, view.mesh.scale.x)
  const live = seconds => {
    for (let i = 0; i < seconds * 30; i++) {
      for (const controller of controllers) controller.update(1 / 30)
      body.update(1 / 30)
      view.update(1 / 30)
    }
  }
  assert.deepEqual(body.acts, ['crouch', 'rest', 'peek', 'wounded', 'attack'])

  body.act('rest')
  live(.1)
  assert.equal(view.clip, 'crouchDown')
  live(2)
  assert.equal(view.clip, 'crouchRest')
  body.act('peek')
  live(.1)
  assert.equal(view.clip, 'crouchPeek')

  body.act('attack')
  live(.1)
  assert.equal(view.clip, 'crouchUp')
  assert.equal(body.swing, null)
  live(2)
  assert.ok(body.swing, 'standing, he swings')

  live(2)
  body.act('wounded')
  live(.1)
  assert.equal(view.clip, 'injuredIdle', 'wounded, he stands bent over his wound')
  body.act('wounded')
  live(.1)
  assert.equal(view.clip, 'idle', 'healed, he stands as before')
})
