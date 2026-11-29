import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { register } from 'node:module'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import Assault from '/core/gameplay/controllers/Assault.js'
import GameClock from '/core/runtime/GameClock.js'
import { createPageElements } from './helpers/dom.js'

register('./setup/ammo-node.js', import.meta.url)

test('the Kraljevo scene fields ten insurgents behind their parapet against thirty German defenders in five lines', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture()
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async() => ({
    scene: new THREE.Mesh(new THREE.BoxGeometry(2, 2, 4)), animations: [],
  }))
  t.mock.method(OBJLoader.prototype, 'loadAsync', async() => new THREE.Mesh(new THREE.BoxGeometry(2, 2, 4)))
  t.mock.method(MTLLoader.prototype, 'loadAsync', async() => new MTLLoader().parse('', ''))
  const { default: Kraljevo } = await import('/scenes/3d-tank/Main.js')
  const { posts, defence, kraljevo } = await import('/scenes/3d-tank/kraljevo.js')
  const cleanups = [], objects = []
  const scene = {
    scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), controllers: [],
    session: { scope: { add: cleanup => cleanups.push(cleanup) }, clock: new GameClock() },
    add: (...items) => objects.push(...items), addMesh(mesh) {
      this.scene.add(mesh)
    },
    ui: { scoreUI: (label, value) => `${label} ${value}` },
  }
  t.after(() => {
    for (const object of objects) object.end?.()
    for (const cleanup of cleanups) cleanup()
  })
  await Kraljevo.prototype.init.call(scene)
  const hud = Kraljevo.prototype.sceneUI.call(scene)
  assert.ok(hud.startsWith('Comrades 10'))
  assert.match(hud, /<progress[^>]*value="100"/, 'the tank whole, its armor bar full')
  assert.equal(scene.guns.length, 2, 'two German guns fire at it')
  assert.equal(new Set(scene.comrades.map(({ x, z }) => `${x},${z}`)).size, 10)
  assert.equal(scene.controllers.filter(controller => controller instanceof Assault).length, 40, 'the insurgents and the Germans alike')
  const viewOf = body => objects.find(object => object.body === body && object.mesh)
  const [, , , rifleman, furCap] = scene.comrades
  assert.ok(viewOf(rifleman).mesh.getObjectByName('Partisan').material.some(material => material.name === 'cockade'))
  assert.ok(viewOf(furCap).mesh.getObjectByName('Šubara'))

  assert.equal(scene.enemies.length, 30)
  assert.equal(furCap.reach, furCap.gun.reach)
  const [first] = scene.comrades
  const from = { x: -8, y: 1.2, z: 60.5 }, way = { x: first.x - from.x, y: .8 - from.y, z: first.z - from.z }
  assert.ok(first.obstacleAt(from, way, 500) < Math.hypot(way.x, way.y, way.z) - 1,
    'a German shot at a man crouched behind the insurgents parapet stops at it')
  assert.equal(posts.filter(({ arm }) => arm === 'machineGun').length, 2)
  const [firstBarricade, secondBarricade] = kraljevo.barricades.slice(1)
  const { square, street } = kraljevo
  const ranges = [[kraljevo.trench.z, street.from, 15], [firstBarricade, secondBarricade, 5],
    [secondBarricade, square.z - square.radius, 5], [square.z - square.radius, square.z, 5]]
  for (const [from, to, count] of ranges) {
    const line = scene.enemies.filter(({ z }) => z >= from && z < to)
    assert.equal(line.length, count)
    assert.ok(line.some(({ x }) => x < 0) && line.some(({ x }) => x > 0))
  }
  const fighters = scene.controllers.filter(controller => controller instanceof Assault)
  for (const [i, { x, z, arm }] of posts.entries()) {
    const enemy = scene.enemies[i]
    assert.deepEqual([enemy.x, enemy.z, enemy.damage], [x, z, defence[arm].damage])
    assert.equal(enemy.reach, enemy.gun.reach, 'each reaches as far as his gun')
    const { enemies } = fighters.find(({ body }) => body === enemy)
    assert.ok(enemies.includes(rifleman) && enemies.includes(furCap), 'each fires on the insurgents')
  }
})
