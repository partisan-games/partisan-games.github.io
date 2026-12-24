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

test('the wheels of an armoured car on its side stand still while it trembles there', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { default: ArmoredCar, modelsOf } = await import('/scenes/dalmatia/ArmoredCar.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  await requestModels(modelsOf('sdkfz222'))
  const car = new ArmoredCar({ id: 'sdkfz222', at: new THREE.Vector3(), world: new PhysicsWorld() })
  const { mesh } = car
  const wheels = []
  mesh.traverse(part => {
    if (/^(wheel|steer)-/.test(part.name)) wheels.push(part)
  })
  // on its side, nose a little up, then shaken by a few millimetres and a hair of a turn each step
  mesh.quaternion.setFromEuler(new THREE.Euler(-.3, 0, Math.PI / 2))
  car.rolling.update()
  const still = wheels.map(part => part.quaternion.clone())
  for (let i = 0; i < 20; i++) {
    mesh.position.x += (i % 2 ? 1 : -1) * .004
    mesh.position.z += (i % 3 ? 1 : -1) * .003
    mesh.rotateY((i % 2 ? 1 : -1) * .01)
    car.rolling.update()
  }
  assert.ok(wheels.length >= 4 && car.rolling, `${wheels.length} wheels`)
  wheels.forEach((part, i) => assert.ok(part.quaternion.equals(still[i]), part.name))
  car.dispose?.()
})

test('each armoured car is put down with its wheels just over the ground, not dropped onto it', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { default: ArmoredCar, armoredCars, modelsOf } = await import('/scenes/dalmatia/ArmoredCar.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  for (const id of Object.keys(armoredCars)) {
    await requestModels(modelsOf(id))
    const car = new ArmoredCar({ id, at: new THREE.Vector3(0, 30, 0), world: new PhysicsWorld() })
    car.mesh.updateMatrixWorld(true)
    let lowest = Infinity
    car.mesh.traverse(part => {
      if (part.name.startsWith('wheel-') && part.userData.radius) lowest = Math.min(lowest, new THREE.Box3().setFromObject(part).min.y)
    })
    assert.ok(lowest > 30 && lowest < 30.25, `${id}: wheels at ${lowest.toFixed(2)} m`)
  }
})

test('the engine of an armoured car is loud enough, idling, for the mix to play it at the usual volume', async() => {
  const { engineVolume } = await import('/scenes/dalmatia/ArmoredCar.js')
  const { audioGroups, audioProfiles, mixHeadroom, voiceLimits } = await import('/core/io/audio/audioProfiles.js')
  const { default: config } = await import('/config.js')
  const { engine } = audioProfiles
  // engine-diesel.mp3 is about −24 dB; at the car the distance takes nothing off
  const recording = 10 ** (-24 / 20)
  const heard = engineVolume.idle * engine.trim * audioGroups[engine.group] * mixHeadroom * config.volume * recording
  assert.ok(heard > voiceLimits.enter * 10 ** (3 / 20), `${(20 * Math.log10(heard)).toFixed(1)} dB`)
})
