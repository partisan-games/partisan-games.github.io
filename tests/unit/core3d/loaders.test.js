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

test('game GLB and texture URLs resolve together while ordinary loads keep the original URL', async t => {
  const original = '/assets/models/props/sandbags/sandbags.glb'
  const external = '/assets/models/props/sandbags/color.webp'
  const entry = path => ({ variants: [{ path, width: 256, height: 256 }] })
  const gameAssets = { width: 640, entries: {
    [original]: entry('/assets/models/props/sandbags/sandbags-256-phone.glb'),
    [external]: entry('/assets/models/props/sandbags/color-256-phone.webp'),
  } }
  const requests = []
  const bytes = await readFile(new URL('../../../assets/models/props/sandbags/sandbags.glb', import.meta.url))
  const loader = {
    loadAsync(url) {
      requests.push([url, this.manager.resolveURL(external), this.manager.resolveURL('blob:embedded')])
      return this.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
    },
  }
  t.mock.method(GLTFLoader.prototype, 'loadAsync', loader.loadAsync)
  const file = 'props/sandbags/sandbags.glb'
  await Promise.all([loadGlb({ file }), loadGlb({ file, gameAssets })])
  assert.deepEqual(requests.sort(), [
    ['/assets/models/props/sandbags/sandbags-256-phone.glb', '/assets/models/props/sandbags/color-256-phone.webp', 'blob:embedded'],
    [original, external, 'blob:embedded'],
  ])
})
