import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import RailwayPiece, { railwayPieces } from '/core3d/actor/buildings/Railway.js'

test('every piece of track lies on the ground, its sleepers not sunk below it', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  // Oštrelj lays the narrow track by the height of its rails under the wheels, its sleepers in the ground
  const tracks = Object.keys(railwayPieces).filter(kind => !['bridge', 'truss-bridge', 'arch-bridge', 'narrow-track'].includes(kind))
  await requestModels(tracks.map(kind => railwayPieces[kind].model))
  for (const kind of tracks) {
    const { min } = new THREE.Box3().setFromObject(new RailwayPiece(kind).mesh)
    assert.ok(Math.abs(min.y) < .01, `${kind} stands ${min.y.toFixed(2)} m off the ground`)
  }
})
