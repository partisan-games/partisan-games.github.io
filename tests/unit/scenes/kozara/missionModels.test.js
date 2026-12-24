import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { readFile } from 'node:fs/promises'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../../helpers/dom.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Kozara, { continueWithMission } from '/scenes/kozara/Main.js'
import { columnModels, TargetView, trainModels } from '/scenes/kozara/targets.js'
import DistantTargets, { far } from '/scenes/kozara/DistantTargets.js'

/** Kozara's own fetch of the land, its models and textures from disk, never drawn; gives the model files asked for. */
function fromDisk(t) {
  const asked = []
  const bytesOf = async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  }
  t.mock.method(globalThis, 'fetch', async url => new Response(await readFile('.' + decodeURI(url))))
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    asked.push(url)
    return new GLTFLoader().parseAsync(await bytesOf(url), '')
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    asked.push(url)
    return new FBXLoader().parse(await bytesOf(url), '')
  })
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture()
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  return asked
}

/** The scene of `mission` set up with none of the page, as the difficulty bot sets it up, its init done. */
async function started(mission) {
  continueWithMission(mission)
  const parent = Object.getPrototypeOf(Kozara)
  Object.setPrototypeOf(Kozara, class {})
  let scene
  try {
    scene = new Kozara()
  } finally {
    Object.setPrototypeOf(Kozara, parent)
  }
  Object.assign(scene, {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    enlisted: new Map(), ui: { ended: false, showMessage() {} },
    add(...children) {
      this.world.add(...children)
    },
    addMesh() {},
  })
  await scene.init()
  return scene
}

const files = models => models.map(({ file }) => file)
const askedFor = (asked, file) => asked.some(url => url.endsWith('/' + file))

test('each Kozara mission has and loads only its own targets: the columns, or the armoured train', async t => {
  createPageElements()
  const asked = fromDisk(t)
  const convoy = await started(0)
  assert.ok(convoy.convoy.length && !convoy.train)
  assert.ok(files(columnModels).every(file => askedFor(asked, file)))
  assert.ok(!files(trainModels).some(file => askedFor(asked, file)), 'the convoy mission loads no train')

  asked.length = 0
  const train = await started(1)
  assert.ok(train.train && !train.convoy.length)
  assert.ok(files(trainModels).every(file => askedFor(asked, file)))
  assert.ok(!files(columnModels).some(file => askedFor(asked, file)), 'the train mission loads no column')
})

test('the far living vehicles are drawn in batches of their kind, the near ones and the wrecks as their own models', async t => {
  createPageElements()
  fromDisk(t)
  const { convoy, scene, camera } = await started(0)
  const [near, wreck, ...others] = convoy
  const views = convoy.map(body => new TargetView(body))
  scene.add(...views.map(({ mesh }) => mesh))
  const distant = new DistantTargets(views, camera)
  const drawn = () => views.filter(({ mesh }) => mesh.parent).map(({ body }) => body)
  const batched = () => distant.kinds.reduce((sum, { batches }) => sum + batches[0].count, 0)
  // all of them put in one line ahead of the camera, the first one near it
  camera.position.set(0, 50, 0)
  camera.rotation.set(0, 0, 0)
  camera.far = 1e5
  camera.updateProjectionMatrix()
  convoy.forEach((body, i) => Object.assign(body, { x: 0, y: 50, z: -(i ? far + i * 30 : far / 2) }))
  views.forEach(view => view.place())
  distant.update()
  assert.deepEqual(drawn(), [near])
  assert.equal(batched(), others.length + 1)

  wreck.takeHit(1e6)
  views[1].update(1 / 30, 0)
  distant.update()
  assert.deepEqual(drawn(), [near, wreck], 'a wreck burns as its own model')
  assert.equal(batched(), others.length)

  camera.rotation.y = Math.PI
  distant.update()
  assert.equal(batched(), 0, 'nothing behind the camera is drawn')
  views.forEach(view => view.end())
  assert.equal(drawn().length, views.length, 'the scene frees them all')
})

test('every column on the roads of Kozara is of one tank, one lorry and one half-track (owner)', async() => {
  const { column, convoy, columnVehicles } = await import('/scenes/kozara/targets.js')
  const files = new Set([...column.order, ...convoy.pattern].map(name => columnVehicles[name].model.file))
  assert.equal(files.size, 3)
})
