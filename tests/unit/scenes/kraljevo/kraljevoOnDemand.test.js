import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import GameClock from '/core/runtime/GameClock.js'
import ResourceScope from '/core/runtime/ResourceScope.js'
import { requestModels } from '/core3d/assets/models.js'
import { buildNear, buildRest } from '/core3d/assets/piecesOnDemand.js'
import { gunModels, kraljevo, layKraljevo, models } from '/scenes/kraljevo/kraljevo.js'

register('../../setup/ammo-node.js', import.meta.url)
const { layValley, models: valleyModels } = await import('/scenes/kraljevo/valley.js')

/** The same run of random numbers for each build, from `seed`. */
const seeded = seed => {
  let state = seed
  return () => {
    state = state * 16807 % 2147483647
    return (state - 1) / 2147483646
  }
}

const rounded = values => values.map(value => value.toFixed(3)).join(',')
/** Where a mesh stands and how much room it takes, and how heavy it is when it is a body. */
const footprint = (mesh, mass = '') => {
  const { min, max } = new THREE.Box3().setFromObject(mesh)
  return `${mesh.name}|${mass}|${rounded(min.toArray())}|${rounded(max.toArray())}`
}

/** Lays out Kraljevo and its valley afresh, with what a scene gets of them: bodies, cover and cover spots. */
function layLevel(seed, t) {
  // only the layout is seeded: were a piece to draw a random number as it is built, the two builds would differ
  const random = t.mock.method(Math, 'random', seeded(seed))
  const scene = new THREE.Scene(), bodies = [], spots = []
  const physics = { scene, add(mesh, mass) {
    bodies.push([mesh, mass])
    scene.add(mesh)
  } }
  const { cover, pieces } = layKraljevo(physics, spot => spots.push(spot))
  pieces.push(...layValley(physics))
  random.mock.restore()
  const state = () => ({
    bodies: bodies.map(([mesh, mass]) => footprint(mesh, mass)).sort(),
    cover: cover.map(mesh => footprint(mesh)).sort(),
    spots: spots.map(({ at, radius }) => rounded([at.x, at.z, radius])).sort(),
  })
  return { pieces, state }
}

function mockLoads(t) {
  const placeholder = () => new THREE.Mesh(new THREE.BoxGeometry(2, 1, 3))
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture()
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async() => placeholder())
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async() => ({ scene: placeholder(), animations: [] }))
  t.mock.method(OBJLoader.prototype, 'loadAsync', async() => placeholder())
  t.mock.method(MTLLoader.prototype, 'loadAsync', async() => new MTLLoader().parse('', ''))
}

test('Kraljevo built piece by piece, as its models arrive, ends with the bodies and cover of one built all at once', { timeout: 20_000 }, async t => {
  mockLoads(t)
  await requestModels(gunModels)

  const streamed = layLevel(7, t)
  const scope = new ResourceScope({ clock: new GameClock() })
  const rest = await buildNear(streamed.pieces, { from: kraljevo.start, within: kraljevo.nearby, scope })
  const beforeStart = streamed.state()
  assert.ok(rest.length > 0, 'the farther pieces wait for the Start')
  assert.ok(rest.every(({ at }) => Math.hypot(at.x - kraljevo.start.x, at.z - kraljevo.start.z) > kraljevo.nearby))
  const built = new Set()
  for (const piece of rest) {
    const { build } = piece
    piece.build = () => {
      build()
      built.add(piece)
    }
  }
  buildRest(rest, { from: () => kraljevo.start, scope })
  // each load passes through imports, which take real time; the test's timeout ends a wait for a piece that never comes
  while (built.size < rest.length) await new Promise(done => {
    setImmediate(done)
  })

  const upFront = layLevel(7, t)
  await requestModels([...models, ...valleyModels])
  for (const piece of upFront.pieces) piece.build()

  const all = upFront.state(), arrived = streamed.state()
  assert.ok(beforeStart.bodies.length < all.bodies.length && beforeStart.cover.length < all.cover.length)
  assert.deepEqual(arrived.bodies, all.bodies)
  assert.deepEqual(arrived.cover, all.cover)
  assert.deepEqual(arrived.spots, all.spots)
})
