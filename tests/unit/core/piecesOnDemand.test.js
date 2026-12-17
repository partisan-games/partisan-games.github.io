import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import GameClock from '/core/runtime/GameClock.js'
import ResourceScope from '/core/runtime/ResourceScope.js'
import { requestModels } from '/core3d/assets/models.js'
import { buildNear, buildRest } from '/core3d/assets/piecesOnDemand.js'

const turn = () => new Promise(done => {
  setImmediate(done)
})
/**
 * Waits until `check()` holds. A load passes through the loader's own awaits, among them imports, which take real time,
 * so the wait counts no turns; the test's timeout ends it.
 */
const until = async check => {
  while (!check()) await turn()
}
/** Gives a wrong load or build the time to show; what must happen is awaited with `until`. */
const settle = async() => {
  for (let i = 0; i < 50; i++) await turn()
}
const timeout = { timeout: 10_000 }

/**
 * Model loads the test answers by hand: `answer(name)` delivers one, `fail(name)` refuses it; `asked` lists the
 * models asked for, in order.
 */
function loadsByHand(t) {
  const waiting = new Map(), asked = []
  t.mock.method(GLTFLoader.prototype, 'loadAsync', url => new Promise((resolve, reject) => {
    const name = url.slice(url.lastIndexOf('/') + 1, -'.glb'.length)
    asked.push(name)
    waiting.set(name, { resolve, reject })
  }))
  const take = name => {
    const load = waiting.get(name)
    waiting.delete(name)
    return load
  }
  return {
    asked,
    answer: name => take(name).resolve({ scene: new THREE.Mesh(new THREE.BoxGeometry()), animations: [] }),
    fail: name => take(name).reject(new Error(`${name} did not load`)),
  }
}

/** Pieces `x` metres along, each with its own model, unique to `test`; `built` lists them as they are built. */
function piecesAt(test, places) {
  const built = []
  const pieces = Object.entries(places).map(([name, x]) => ({
    name, at: { x, z: 0 }, models: [{ file: `on-demand/${test}/${name}.glb`, scale: 1 }], build: () => built.push(name),
  }))
  return { pieces, built }
}

test('before the Start only the pieces in sight are built; the far ones and a failed one wait for later', timeout, async t => {
  const loads = loadsByHand(t)
  const { pieces, built } = piecesAt('near', { close: 10, failing: 20, far: 200 })
  const near = buildNear(pieces, { from: { x: 0, z: 0 }, within: 125, scope: new ResourceScope() })
  await until(() => loads.asked.length === 2)
  await settle()
  assert.deepEqual(loads.asked, ['close', 'failing'], 'nothing beyond reach is asked for')
  loads.answer('close')
  loads.fail('failing')
  const rest = await near
  assert.deepEqual(built, ['close'])
  assert.deepEqual(rest.map(({ name }) => name), ['failing', 'far'])
})

test('a game ended while its pieces in sight load builds none of them', timeout, async t => {
  const loads = loadsByHand(t)
  const { pieces, built } = piecesAt('ended-near', { close: 10 })
  const scope = new ResourceScope()
  const near = buildNear(pieces, { from: { x: 0, z: 0 }, within: 125, scope })
  await until(() => loads.asked.length === 1)
  scope.dispose()
  loads.answer('close')
  assert.deepEqual(await near, [])
  assert.deepEqual(built, [])
})

test('after the Start the rest loads nearest the player first, a failed load is tried again, and nothing is built once the game ends', timeout, async t => {
  const loads = loadsByHand(t)
  const { pieces, built } = piecesAt('rest', { farthest: 300, nearest: 130, middle: 200 })
  const clock = new GameClock(), scope = new ResourceScope({ clock })
  const player = { x: 0, z: 0 }
  buildRest(pieces, { from: () => player, scope, retry: 3, parallel: 1 })
  await until(() => loads.asked.length === 1)
  await settle()
  assert.deepEqual(loads.asked, ['nearest'], 'one at a time')
  // meanwhile the player has driven on, past the middle one, close to the farthest
  player.x = 290
  loads.fail('nearest')
  await until(() => loads.asked.length === 2)
  assert.deepEqual(loads.asked, ['nearest', 'farthest'], 'the next is the nearest to where the player is now')
  loads.answer('farthest')
  await until(() => loads.asked.length === 3)
  assert.deepEqual(loads.asked, ['nearest', 'farthest', 'middle'])
  loads.answer('middle')
  await until(() => built.length === 2)
  assert.deepEqual(built, ['farthest', 'middle'])

  clock.advance(2.9)
  await settle()
  assert.equal(loads.asked.length, 3, 'no retry before its time')
  clock.advance(.2)
  await until(() => loads.asked.length === 4)
  assert.equal(loads.asked.at(-1), 'nearest', 'tried again on the game clock')
  scope.dispose()
  loads.answer('nearest')
  await requestModels(pieces.find(({ name }) => name === 'nearest').models)
  await settle()
  assert.deepEqual(built, ['farthest', 'middle'], 'a load that arrives after the game adds nothing')
})
