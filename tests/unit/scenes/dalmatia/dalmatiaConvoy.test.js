import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../../helpers/dom.js'

register('../../setup/ammo-node.js', import.meta.url)
let PhysicsWorld
before(async() => {
  createPageElements()
  PhysicsWorld = (await import('/core3d/physics/PhysicsWorld.js')).default
  await (await import('/core3d/physics/index.js')).ammoReady
})

/** A straight road up +z on a level slab, and the columns on it. */
async function road(t) {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { default: Convoy, models, columns } = await import('/scenes/dalmatia/convoy.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  await requestModels(models)
  const physics = new PhysicsWorld()
  const slab = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 2200))
  slab.position.set(0, -.5, 1000)
  physics.add(slab, 0)
  const curve = new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(0, 0, 2000))
  const convoy = new Convoy({ curve, groundAt: () => 0, physics })
  t.after(() => {
    convoy.end()
    physics.dispose()
  })
  return { convoy, physics, first: columns[0] }
}

test('a column sets out down the road toward the car once it comes near, upright on its side', async t => {
  const { convoy, physics, first } = await road(t)
  const lead = convoy.vehicles[0]
  const car = { x: 0, z: first.at - 100 }
  for (let i = 0; i < 30; i++) {
    convoy.drive(1 / 30, { x: 0, z: 0 })
    physics.update(1 / 30)
  }
  const waited = lead.body.position.z
  assert.ok(Math.abs(waited - first.at) < 1, `${waited} m along before the car came near`)
  for (let i = 0; i < 90; i++) {
    convoy.drive(1 / 30, car)
    physics.update(1 / 30)
  }
  const { position, quaternion } = lead.body
  assert.ok(first.at - position.z > 20, `${(first.at - position.z).toFixed(1)} m driven in 3 s`)
  assert.ok(Math.abs(position.x) < 2.5, `${position.x.toFixed(2)} m off the road's middle`)
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(quaternion)
  assert.ok(up.y > .95, `leans ${up.y.toFixed(3)}`)
})

test('a driving vehicle the car meets takes its armour by how fast they meet, once', async t => {
  const { convoy } = await road(t)
  const [lead] = convoy.vehicles
  const { Ammo } = await import('/core3d/physics/index.js')
  const pointer = Ammo.getPointer(lead.body.userData.body)
  lead.velocity.set(0, 0, -10)
  const head = convoy.hit(pointer, new THREE.Vector3(0, 0, 20))
  const slow = 30 * 2.5
  assert.ok(head >= slow, `${head} armour from meeting at 30 m/s`)
  assert.equal(convoy.hit(pointer, new THREE.Vector3(0, 0, 20)), 0)
})

test('the columns from Mostar load only the Opel Blitz of the wrecks (owner)', async() => {
  const { models } = await import('/scenes/dalmatia/convoy.js')
  const { warDebris } = await import('/core3d/actor/buildings/WarDebris.js')
  assert.deepEqual(models, [warDebris.truck.model])
})
