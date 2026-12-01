import { test, before, after, mock } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'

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
  const { default: GameObject2D } = await import('/core/actor/GameObject2D.js')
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

test('a loaded model and its clones keep the address of their file', async t => {
  const loaders = await import('/core3d/loaders.js')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const { Group } = await import('three')
  t.mock.method(FBXLoader.prototype, 'loadAsync', async() => new Group())
  const mesh = await loaders.loadModel({ file: 'tank.fbx', prefix: 'tank/' })
  assert.equal(mesh.userData.file, '/assets/models/tank/tank.fbx')
  assert.equal(mesh.clone().userData.file, '/assets/models/tank/tank.fbx')
})

test('textured shapes take their textures from /assets/images/textures', async() => {
  const { createBox } = await import('/core3d/geometry/index.js')
  assert.deepEqual(await requestsOf(async() => createBox({ file: 'crate.gif' })), ['/assets/images/textures/crate.gif'])
})

test('sounds come from /assets/sounds', async() => {
  const { AudioEngine } = await import('/core/io/audio/AudioEngine.js')
  const engine = new AudioEngine()
  assert.equal(pathOf(engine.url('rafal.mp3')), '/assets/sounds/rafal.mp3')
})
