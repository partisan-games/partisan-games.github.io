import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from './helpers/dom.js'

test('every pool plane in the catalogue flies there, holding its fire, its propellers on its nose ahead and its guns on it', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { aircraft: pool } = await import('/core3d/aircraft/derived/ww2Aircraft.js')
  const { aircraft } = await import('/catalog/stories/objects3d.js')
  const { loadedModel } = await import('/core3d/assets/models.js')
  const { default: GameClock } = await import('/core/runtime/GameClock.js')
  const { firearmOf } = await import('/core/gameplay/Firearm.js')
  const cleanup = []
  t.after(() => cleanup.reverse().forEach(fn => fn()))
  // the owner takes some planes out of the catalogue only, and they stay in the pool
  const stories = Object.entries(pool).map(([id, plane]) => [aircraft.find(story => story.id === `${id}-3d`), plane, `${id}-3d`])
    .filter(([story]) => story)
  assert.ok(stories.length > 0)
  for (const [story, plane, id] of stories) {
    const { description } = plane
    const stage = { controllers: [], session: { clock: new GameClock(), scope: { add: fn => cleanup.push(fn) } }, add() {}, addBehind() {} }
    const body = await story.create(stage)
    assert.ok(body.states.includes('attack'), id)
    assert.equal(body.state, 'idle', `${id} flies on at rest, holding its fire until told`)
    const mesh = loadedModel(description.model), box = new THREE.Box3().setFromObject(mesh, true)
    for (const name of description.propellerNames) {
      const propeller = new THREE.Box3().setFromObject(mesh.getObjectByName(name), true)
      assert.ok(propeller.max.z < box.min.z + .25 * (box.max.z - box.min.z), `${id}: ${name} on the nose`)
    }
    const reach = box.clone().expandByScalar(.3)
    for (const { gun, rounds, at } of description.guns) {
      assert.ok(firearmOf(gun) && rounds > 0, `${id}: ${gun}`)
      for (const { ahead, up, side } of at) assert.ok(reach.containsPoint(new THREE.Vector3(side, up, -ahead)), `${id}: ${gun} on the plane`)
    }
  }
})
