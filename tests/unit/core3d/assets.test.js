import { test, before, after, mock } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

// the files that game code asks for, as paths from the site root
const requested = []
const pathOf = url => new URL(url, location.href).pathname

before(() => {
  createPageElements()
  mock.method(globalThis, 'fetch', input => {
    requested.push(pathOf(input.url ?? input))
    return Promise.reject(new Error('no network in unit tests'))
  })
  const createElementNS = document.createElementNS.bind(document)
  mock.method(document, 'createElementNS', (namespace, name) => {
    const element = createElementNS(namespace, name)
    if (name === 'img') Object.defineProperty(element, 'src', { set: url => requested.push(pathOf(url)) })
    return element
  })
})

after(() => mock.restoreAll())

const tick = () => new Promise(resolve => {
  setTimeout(resolve, 10)
})

/** Starts a loader and returns the first path it asks for; the file never arrives. */
async function requestsOf(load) {
  requested.length = 0
  load().catch(() => {})
  // the first call also loads the three.js loader module
  for (let i = 0; i < 300 && !requested.length; i++) await tick()
  return [...requested]
}

test('2D objects and backgrounds take their images from /assets/images', async() => {
  const { default: GameObject2D } = await import('/core/actor/sprites/GameObject2D.js')
  const { default: Background } = await import('/core/objects/Background.js')

  assert.equal(pathOf(new GameObject2D('armies/tenk.png').image.src), '/assets/images/armies/tenk.png')
  assert.equal(pathOf(new Background('background/nebo.jpg').image.src), '/assets/images/background/nebo.jpg')
})

test('model loaders take models from /assets/models and textures from /assets/images/textures', async() => {
  const loaders = await import('/core3d/loaders.js')

  assert.deepEqual(await requestsOf(() => loaders.loadGlb({ file: 'tank/tank.glb' })), ['/assets/models/tank/tank.glb'])
  assert.deepEqual(await requestsOf(() => loaders.loadFbx({ file: 'soldier/soldier.fbx' })), ['/assets/models/soldier/soldier.fbx'])
  assert.deepEqual(await requestsOf(() => loaders.loadDae({ file: 'house/house.dae' })), ['/assets/models/house/house.dae'])
  assert.deepEqual(await requestsOf(() => loaders.loadObj({ file: 'boat/boat.obj', mtl: 'boat/boat.mtl' })), ['/assets/models/boat/boat.mtl'])
  assert.deepEqual(await requestsOf(() => loaders.loadMd2({ file: 'ogro/ogro.md2', texture: 'ogro/skin.jpg' })), ['/assets/models/ogro/skin.jpg'])
})

test('a model takes its pictures as WebP from its own folder, never from the site it was exported at', async t => {
  const loaders = await import('/core3d/loaders.js')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const { Group } = await import('three')
  let manager
  const loader = {
    async loadAsync() {
      ;({ manager } = this)
      return new Group()
    },
  }
  t.mock.method(FBXLoader.prototype, 'loadAsync', loader.loadAsync)
  await loaders.loadFbx({ file: 'building/town/house/house.fbx' })
  assert.equal(manager.resolveURL('https://example.com/3dmodels/X/Prev/house_diff.jpg'), '/assets/models/building/town/house/house_diff.webp')
  assert.equal(manager.resolveURL('/assets/models/building/town/house/https://example.com/X/Prev/house_diff.jpg'),
    '/assets/models/building/town/house/house_diff.webp')
  assert.equal(manager.resolveURL('/assets/models/building/town/house/own.PNG'), '/assets/models/building/town/house/own.webp')
  assert.equal(manager.resolveURL('blob:http://localhost/1234'), 'blob:http://localhost/1234')
})

test('every picture a model file names and the project has lies where the model looks for it, not in a folder of its own', async() => {
  const { readdir, readFile } = await import('node:fs/promises')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const { LoadingManager } = await import('three')
  const { sep } = await import('node:path')
  const files = (await readdir('assets/models', { recursive: true })).map(file => file.split(sep).join('/'))
  const misplaced = []
  for (const model of files.filter(file => /\.fbx$/i.test(file))) {
    const folder = model.slice(0, model.lastIndexOf('/') + 1), named = []
    const manager = new LoadingManager()
    manager.setURLModifier(url => (named.push(url), 'data:,'))
    const data = await readFile(`assets/models/${model}`)
    new FBXLoader(manager).parse(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '')
    for (const url of named.filter(url => !url.startsWith('blob:'))) {
      const picture = url.split('/').pop().replace(/\.(jpe?g|png|tga)$/i, '.webp')
      // a pixel-art folder keeps its redrawn copy of a picture, by its name, whose original the model need not load
      const kept = files.filter(file => file.startsWith(folder) && file.endsWith(`/${picture}`) && !file.includes('/pixel-art/'))
      if (kept.length && !kept.includes(folder + picture)) misplaced.push(`${model}: ${kept[0]}`)
    }
  }
  assert.deepEqual(misplaced, [])
})

test('no glTF model shows its picture only as a glow over a black paint, which the light of a scene never reaches', async() => {
  const { readdir, readFile } = await import('node:fs/promises')
  const glowing = []
  for (const file of (await readdir('assets/models', { recursive: true })).filter(file => /\.gl(b|tf)$/.test(file))) {
    const bytes = await readFile(`assets/models/${file}`)
    const json = file.endsWith('.gltf') ? bytes.toString() : bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString()
    for (const material of JSON.parse(json).materials ?? [])
      if (material.emissiveTexture && !material.pbrMetallicRoughness?.baseColorTexture) glowing.push(`${file}: ${material.name}`)
  }
  assert.deepEqual(glowing, [])
})

test('every material of a model names its metalness, which glTF otherwise takes as 1, so the model shines like steel', async() => {
  const { readdir, readFile } = await import('node:fs/promises')
  const shining = []
  for (const file of (await readdir('assets/models', { recursive: true })).filter(file => /\.gl(b|tf)$/.test(file))) {
    const bytes = await readFile(`assets/models/${file}`)
    const json = file.endsWith('.gltf') ? bytes.toString() : bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString()
    for (const material of JSON.parse(json).materials ?? [])
      if (!('metallicFactor' in (material.pbrMetallicRoughness ?? {}))) shining.push(`${file}: ${material.name}`)
  }
  assert.deepEqual(shining, [])
})

test('every picture inside a GLB model has its bytes, so no part of the model is drawn white', async() => {
  const { readdir, readFile } = await import('node:fs/promises')
  const empty = []
  for (const file of (await readdir('assets/models', { recursive: true })).filter(file => file.endsWith('.glb'))) {
    const bytes = await readFile(`assets/models/${file}`)
    const { images = [], bufferViews } = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString())
    images.forEach((image, i) => {
      if ('bufferView' in image && !bufferViews[image.bufferView].byteLength) empty.push(`${file}: ${i}`)
    })
  }
  assert.deepEqual(empty, [])
})

test('a loaded model and its clones keep the address of their file', async t => {
  const loaders = await import('/core3d/loaders.js')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const { Group } = await import('three')
  t.mock.method(FBXLoader.prototype, 'loadAsync', async() => new Group())
  const mesh = await loaders.loadModel({ file: 'tank.fbx', prefix: 'tank/' })
  assert.equal(mesh.userData.file, '/assets/models/tank/tank.fbx')
  assert.equal(mesh.clone().userData.file, '/assets/models/tank/tank.fbx')
})

test('a model turned round and centred stands in the middle, not off it by twice its own offset', async t => {
  const loaders = await import('/core3d/loaders.js')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const { Box3, BoxGeometry, Group, Mesh, Vector3 } = await import('three')
  // a hull of 4 by 2 by 6 drawn a metre to the side of its origin and two ahead
  t.mock.method(FBXLoader.prototype, 'loadAsync', async() => new Group().add(new Mesh(new BoxGeometry(4, 2, 6)).translateX(1).translateZ(2)))
  const mesh = await loaders.loadModel({ file: 'hull.fbx', scale: 1, angle: Math.PI, shouldCenter: true, shouldAdjustHeight: true })
  const box = new Box3().setFromObject(mesh)
  assert.ok(box.getCenter(new Vector3()).setY(0).length() < 1e-9, 'its middle over the origin')
  assert.ok(Math.abs(box.min.y) < 1e-9, 'on the ground')
})

test('textured shapes take their textures from /assets/images/textures', async() => {
  const { createBox } = await import('/core3d/geometry/index.js')
  assert.deepEqual(await requestsOf(async() => createBox({ file: 'crate.webp' })), ['/assets/images/textures/crate.webp'])
})

test('sounds come from /assets/sounds', async() => {
  const { AudioEngine } = await import('/core/io/audio/AudioEngine.js')
  const engine = new AudioEngine()
  assert.equal(pathOf(engine.url('rafal.mp3')), '/assets/sounds/rafal.mp3')
})

test('a model given a texture of its own is still drawn from both sides when asked', async t => {
  const loaders = await import('/core3d/loaders.js')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const THREE = await import('three')
  t.mock.method(FBXLoader.prototype, 'loadAsync', async() => {
    const group = new THREE.Group()
    group.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshPhongMaterial()))
    return group
  })
  t.mock.method(THREE.TextureLoader.prototype, 'loadAsync', async() => new THREE.Texture())
  const model = await loaders.loadFbx({ file: 'building/monument/m.fbx', texture: 'terrain/beton.gif', doubleSide: true })
  let material
  model.traverse(part => {
    if (part.isMesh) ({ material } = part)
  })
  assert.ok(material.map, 'its own texture')
  assert.equal(material.side, THREE.DoubleSide)
})

test('a pixel-art texture of a model, given or its own, is drawn by the nearest pixel, its pixels sharp', async t => {
  const loaders = await import('/core3d/loaders.js')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const THREE = await import('three')
  t.mock.method(FBXLoader.prototype, 'loadAsync', async() => {
    const group = new THREE.Group()
    group.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshPhongMaterial({ map: new THREE.Texture() })))
    return group
  })
  t.mock.method(THREE.TextureLoader.prototype, 'loadAsync', async() => new THREE.Texture())
  const mapOf = async(pixelated, texture) => {
    let map
    const model = await loaders.loadFbx({ file: 'building/monument/m.fbx', texture, pixelated })
    model.traverse(part => {
      if (part.isMesh) ({ map } = part.material)
    })
    return map
  }
  assert.equal((await mapOf(true, 'pixel-art/terrain/beton.webp')).magFilter, THREE.NearestFilter)
  assert.equal((await mapOf(true)).magFilter, THREE.NearestFilter, 'its own picture')
  assert.equal((await mapOf(false, 'terrain/beton.gif')).magFilter, THREE.LinearFilter)
})

test('a look that paints a model anew changes only the materials it names, each picture on the sampling it replaces', async t => {
  const loaders = await import('/core3d/loaders.js')
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const THREE = await import('three')
  const own = new THREE.Texture()
  own.flipY = false
  own.colorSpace = THREE.SRGBColorSpace
  const materials = {
    hull: new THREE.MeshStandardMaterial({ name: 'hull', map: own }),
    wheel: new THREE.MeshStandardMaterial({ name: 'wheel', map: own }),
    track: new THREE.MeshStandardMaterial({ name: 'track', map: own, color: 0x222222 }),
    trim: new THREE.MeshStandardMaterial({ name: 'trim' }),
  }
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async() => ({ scene: new THREE.Group()
    .add(...Object.values(materials).map(material => new THREE.Mesh(new THREE.BoxGeometry(), material))), animations: [] }))
  const pictures = []
  t.mock.method(THREE.TextureLoader.prototype, 'loadAsync', async url => {
    pictures.push(url)
    return new THREE.Texture()
  })
  await loaders.loadGlb({ file: 'tank/t/model.glb', materials: {
    hull: { map: 'tank/t/camo.webp', pixelated: true, channel: 1 }, wheel: { map: 'tank/t/camo.webp' }, trim: { color: [.34, .236, .103] } } })
  assert.deepEqual(pictures, ['/assets/models/tank/t/camo.webp'], 'a picture two materials share loads once')
  const { hull, wheel, track, trim } = materials
  assert.notEqual(hull.map, own)
  assert.equal(hull.map.source, wheel.map.source)
  assert.equal(hull.map.flipY, false)
  assert.equal(hull.map.colorSpace, THREE.SRGBColorSpace)
  assert.equal(hull.map.magFilter, THREE.NearestFilter)
  assert.equal(hull.map.channel, 1, 'the new picture can use its own UV layout')
  assert.equal(wheel.map.channel, 0, 'unspecified UV layouts keep the original channel')
  assert.equal(own.channel, 0, 'the original picture remains unchanged')
  assert.equal(wheel.map.magFilter, THREE.LinearFilter)
  assert.equal(track.map, own)
  assert.deepEqual(trim.color.toArray(), [.34, .236, .103])
})

test('a new livery on a bare model restores its base colours when the picture is taken off', async t => {
  const { loadGlb } = await import('/core3d/loaders.js')
  const { giveMaps, takeMaps } = await import('/catalog/untextured.js')
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const { BoxGeometry, Color, Group, Mesh, MeshStandardMaterial, Texture, TextureLoader } = await import('three')
  const hull = new MeshStandardMaterial({ name: 'hull', color: new Color().setRGB(.17, .15, .06) })
  const wingtip = new MeshStandardMaterial({ name: 'wingtip', color: new Color().setRGB(.8, .53, .05) })
  const slots = [hull, wingtip]
  const baseColours = slots.map(({ color }) => color.toArray())
  const tint = [1.65, 1.9, 1.6]
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async() => ({
    scene: new Group().add(new Mesh(new BoxGeometry(), hull), new Mesh(new BoxGeometry(), wingtip)), animations: [],
  }))
  t.mock.method(TextureLoader.prototype, 'loadAsync', async() => new Texture())
  const materials = { hull: { color: tint, map: 'test/livery.webp' }, wingtip: { color: tint, map: 'test/livery.webp' } }
  const model = await loadGlb({ file: 'test/bare-airframe.glb', materials })
  const taken = new Map()
  const maps = slots.map(({ map }) => map)
  takeMaps(model, taken)
  slots.forEach(({ map, color }, index) => {
    assert.equal(map, null)
    assert.deepEqual(color.toArray(), baseColours[index])
  })
  giveMaps(taken)
  slots.forEach(({ map, color }, index) => {
    assert.equal(map, maps[index])
    assert.deepEqual(color.toArray(), tint)
  })
})
