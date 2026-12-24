import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import { createLandmark, landmarkModels } from '/scenes/ratweek/utils.js'
import { firstHit } from '/core/gameplay/bodies/projectiles/hits.js'
import GameClock from '/core/runtime/GameClock.js'
import { createPageElements } from '../../helpers/dom.js'

test('a bridge is hit all along its length over the river, and only across its own width', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  // every model from the disk: a model not yet published is not on the site the page runs on
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  await requestModels(landmarkModels)
  const { body } = createLandmark({ kind: 'bridge', spans: 3, u: 0, x: 0 }, { clock: new GameClock(), targets: [] })
  // a rocket coming straight down onto the deck, at a point along the bridge and across it
  const strikes = (along, across) => Boolean(firstHit({ start: { x: across, y: 30, z: along }, end: { x: across, y: -30, z: along } }, [body]))
  assert.ok(strikes(20, 0), 'near an end of the bridge')
  assert.ok(strikes(0, 0), 'in its middle')
  assert.ok(!strikes(0, 15), 'beside it, off its width')
})
