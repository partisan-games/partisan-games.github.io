import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { OBB } from 'three/examples/jsm/math/OBB.js'
import { createPageElements } from '../../helpers/dom.js'

register('../../setup/ammo-node.js', import.meta.url)
let PhysicsWorld, createTerrainBodyFromData
before(async() => {
  createPageElements()
  PhysicsWorld = (await import('/core3d/physics/PhysicsWorld.js')).default
  const physics = await import('/core3d/physics/index.js')
  await physics.ammoReady
  ;({ createTerrainBodyFromData } = physics)
})

test('the war\'s traces along the road stay on the ground, none starting inside a wreck to be pushed through it', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 32 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { layWarTraces, models } = await import('/scenes/dalmatia/warTraces.js')
  const { models: enemyModels } = await import('/scenes/dalmatia/enemies.js')
  const guns = [...models, ...enemyModels].filter(({ file }) => /field-gun-75.*\.glb$/.test(file))
  assert.deepEqual([...new Set(guns.map(({ file }) => file))], ['weapon/cannon/field-gun-75.glb'])
  const { tileHeights, tilesAlong } = await import('/scenes/dalmatia/terrain.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  await requestModels(models)
  const physics = new PhysicsWorld()
  t.after(() => physics.dispose())
  // level land in the game's own thin heightfield squares, which a body pressed down passes through
  const curve = new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(0, 0, 2000))
  const groundAt = () => 0
  for (const centre of tilesAlong(curve)) {
    const { data, width, depth } = tileHeights(groundAt, centre)
    const square = new THREE.Object3D()
    square.userData.body = createTerrainBodyFromData({ data, width, depth, mapWidth: width - 1, mapDepth: depth - 1,
      minHeight: 0, maxHeight: .1, x: centre.x, z: centre.z, own: physics.own })
    physics.add(square)
  }
  const ground = new Set(physics.rigidBodies)
  const { wrecks } = layWarTraces({ curve, groundAt, physics, clear: [] })
  const gunWrecks = wrecks.filter(wreck => wreck.mesh?.name === 'FieldGunDamage')
  assert.equal(gunWrecks.length, 3)
  assert.ok(gunWrecks.every(wreck => wreck.phase === 4 && wreck.progress === 1))
  t.after(() => wrecks.forEach(wreck => wreck.end()))
  const pieces = physics.rigidBodies.filter(mesh => !ground.has(mesh))
  assert.ok(pieces.length > 20, `${pieces.length} pieces laid`)
  const boxes = pieces.map(mesh => {
    mesh.geometry.computeBoundingBox()
    mesh.updateMatrixWorld()
    return { mesh, box: new OBB().fromBox3(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld) }
  })
  const wrecksLaid = boxes.filter(({ mesh }) => mesh.geometry.parameters.depth > 2)
  const inside = boxes.filter(piece => wrecksLaid.some(wreck => wreck !== piece && wreck.box.intersectsOBB(piece.box)))
    .map(({ mesh }) => `${mesh.position.x.toFixed(1)},${mesh.position.z.toFixed(1)}`)
  assert.deepEqual(inside, [], 'pieces laid inside a wreck')
  for (let i = 0; i < 60; i++) physics.update(1 / 30)
  const sunk = pieces.filter(mesh => mesh.position.y < -.5)
    .map(mesh => `${mesh.position.x.toFixed(1)},${mesh.position.z.toFixed(1)}`)
  assert.deepEqual(sunk, [], 'pieces fallen through the ground')
})
