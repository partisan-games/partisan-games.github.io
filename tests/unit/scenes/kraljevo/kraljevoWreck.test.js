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

test('the Renault FT shoves a burnt-out lorry of Kraljevo aside, slowly', async t => {
  // Tank.js also loads the Hotchkiss, whose paint maps come through TextureLoader rather than GLTFLoader.
  t.mock.method(THREE.TextureLoader.prototype, 'load', (_url, onLoad) => {
    const texture = new THREE.Texture({ width: 32, height: 64 })
    if (onLoad) queueMicrotask(() => onLoad(texture))
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { default: Tank, models } = await import('/core3d/physics/Tank.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { wreckMass } = await import('/scenes/kraljevo/kraljevo.js')
  await requestModels(models)
  const world = new PhysicsWorld()
  const ground = new THREE.Mesh(new THREE.BoxGeometry(400, 1, 400))
  ground.position.y = -.5
  world.add(ground, 0)
  // two tanks side by side, far apart; a lorry lies across the way of the first only
  const tank = new Tank({ world, pos: { x: 0, y: 1, z: 0 } })
  const free = new Tank({ world, pos: { x: 60, y: 1, z: 0 } })
  t.after(() => {
    tank.end()
    free.end()
    world.dispose()
  })
  const drive = frames => {
    for (let i = 0; i < frames; i++) {
      for (const each of [tank, free]) {
        each.forward()
        each.updatePhysics()
      }
      world.update(1 / 60)
    }
  }
  drive(30)
  const heading = tank.mesh.position.clone().setY(0).normalize()
  // a lorry the size of the wreck, across the way, a few metres ahead
  const lorry = new THREE.Mesh(new THREE.BoxGeometry(6, 2.2, 2.2))
  lorry.position.copy(tank.mesh.position).addScaledVector(heading, 5).setY(1.1)
  lorry.lookAt(lorry.position.clone().add(heading))
  world.add(lorry, wreckMass)
  const start = lorry.position.clone(), from = [tank, free].map(each => each.mesh.position.clone())
  drive(360)
  const pushed = lorry.position.distanceTo(start)
  const [pushing, alone] = [tank, free].map((each, i) => each.mesh.position.distanceTo(from[i]))
  assert.ok(pushed > 1, `the lorry moved ${pushed.toFixed(2)} m`)
  assert.ok(pushing < alone * .8, `slowly: ${pushing.toFixed(1)} m against ${alone.toFixed(1)} m on a free way`)
})
