import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { loadFbx, loadGlb } from '/core3d/loaders.js'
import replacements from '/data/textureReplacements.json' with { type: 'json' }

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

test('an FBX model whose figures are all dressed loads without the pictures it names', async t => {
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const THREE = await import('three')
  const pictures = []
  const bytes = await readFile(new URL('../../../assets/models/character/soldier/german-lowpoly/model.fbx', import.meta.url))
  const loaders = {
    load(url) {
      pictures.push(this.manager.resolveURL(url))
      return new THREE.Texture()
    },
    loadAsync() {
      return this.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
    },
  }
  t.mock.method(THREE.TextureLoader.prototype, 'load', loaders.load)
  t.mock.method(FBXLoader.prototype, 'loadAsync', loaders.loadAsync)
  const file = 'character/soldier/german-lowpoly/model.fbx'
  await loadFbx({ file, ownPictures: false })
  assert.ok(pictures.length && pictures.every(url => url.startsWith('data:')), 'no picture is requested')
  pictures.length = 0
  await loadFbx({ file })
  assert.deepEqual(pictures, ['1507eda0.webp'], 'a model shown as it is keeps its picture')
})

test('an FBX uses its material color for missing placeholders while keeping its real picture', async t => {
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const THREE = await import('three')
  const requests = []
  const loader = {
    async loadAsync() {
      for (const url of ['/assets/models/building/.', '/assets/models/building/town/cabin/default-grey.png',
        '/assets/models/building/town/cabin/pine_yellow.png']) requests.push(this.manager.resolveURL(url))
      return new THREE.Group()
    },
  }
  t.mock.method(FBXLoader.prototype, 'loadAsync', loader.loadAsync)
  await loadFbx({ file: 'building/town/cabin/cabin.fbx', missingPictures: ['default-grey.webp'] })
  assert.ok(requests[0].startsWith('data:image/png;'))
  assert.ok(requests[1].startsWith('data:image/png;'))
  assert.equal(requests[2], '/assets/models/building/town/cabin/pine_yellow.webp')
})

test('registered shared FBX pictures resolve before selecting a phone variant and leave embedded images alone', async t => {
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const THREE = await import('three')
  const pair = Object.entries(replacements).find(([from, to]) => from.endsWith('.webp') && from !== to)
  assert.ok(pair, 'the shared texture registry has a real consumer')
  const [original, canonical] = pair
  const phone = canonical.replace('.webp', '-phone.webp')
  const requested = []
  const loader = {
    async loadAsync() {
      requested.push([this.manager.resolveURL(original), this.manager.resolveURL('blob:embedded'), this.manager.resolveURL('data:image/png;base64,AA==')])
      return new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial())
    },
  }
  t.mock.method(FBXLoader.prototype, 'loadAsync', loader.loadAsync)
  await loadFbx({ file: 'character/shared-test.fbx' })
  await loadFbx({ file: 'character/shared-test.fbx', gameAssets: { width: 640, entries: {
    [canonical]: { variants: [{ path: phone, width: 256, height: 256 }] },
  } } })
  assert.deepEqual(requested, [[canonical, 'blob:embedded', 'data:image/png;base64,AA=='],
    [phone, 'blob:embedded', 'data:image/png;base64,AA==']])
})
