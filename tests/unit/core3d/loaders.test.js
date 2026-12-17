import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { loadGlb } from '/core3d/loaders.js'

test('a GLB model with Draco-compressed geometry loads with its own decoder', async t => {
  let decoder
  const loader = {
    async loadAsync() {
      // before parsing, which in tests would lend a loader without one the test decoder
      decoder = this.dracoLoader
      const bytes = await readFile(new URL('../../../assets/models/props/sandbags/sandbags.glb', import.meta.url))
      return this.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
    },
  }
  t.mock.method(GLTFLoader.prototype, 'loadAsync', loader.loadAsync)
  const model = await loadGlb({ file: 'props/sandbags/sandbags.glb' })
  assert.ok(decoder instanceof DRACOLoader)
  assert.equal(decoder.decoderPath, '/libs/three/examples/jsm/libs/draco/')
  const meshes = []
  model.traverse(part => part.isMesh && meshes.push(part))
  assert.ok(meshes.some(mesh => mesh.geometry.attributes.position.count > 0))
})
