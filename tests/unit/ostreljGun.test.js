import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import HeatedFirearm from '/core/gameplay/HeatedFirearm.js'
import { firearmOf } from '/core/gameplay/Firearm.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import { defence } from '/scenes/ostrelj/defence.js'

const dt = 1 / 60

test('the gun on the last flat wagon fires past the cars ahead and fells the miner the train stops for', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: Train, modelsOf } = await import('/core3d/actor/derived/Train.js')
  const { guns } = await import('/core3d/actor/derived/ww2Guns.js')
  const { default: OstreljScene, ostrelj } = await import('/scenes/ostrelj/Main.js')
  await requestModels([...modelsOf(ostrelj.train), guns['flakvierling-38'].model])
  const train = new Train(ostrelj.train)
  const scene = Object.assign(Object.create(OstreljScene.prototype),
    { train, cars: [...train.mesh.children], home: 0, shotBlocks: [], targets: [] })
  // as the level does it: the smoke joins the train's group before the gun
  scene.addSmoke()
  scene.mountGun()
  scene.placePlayer()
  const last = new THREE.Box3().setFromObject(scene.cars.at(-1))
  assert.ok(scene.gun.position.z > last.min.z && scene.gun.position.z < last.max.z, 'on the last flat wagon')

  const { player } = scene
  // a round fired 6° down to the side, at a rifleman on the ground, is not stopped by the train
  Object.assign(player, { yaw: 0, pitch: -Math.PI / 30 })
  scene.atGun()
  assert.equal(scene.obstacleAt(player.eye, player.aim, 100), 100)

  // the train stands short of the miner, who kneels beside the line
  train.mesh.position.z = scene.home - (defence.miner.at - defence.miner.short)
  const miner = new FrontSoldier({ x: defence.miner.x, z: scene.home - defence.miner.at, groundAt: () => 0 })
  scene.targets.push(miner)
  const chest = { x: miner.x, y: .6, z: miner.z }
  for (let turn = 0; turn < 3; turn++) {
    const { x, y, z } = player.eye
    player.yaw = Math.atan2(z - chest.z, chest.x - x)
    player.pitch = Math.atan2(chest.y - y, Math.hypot(chest.x - x, chest.z - z))
    scene.atGun()
  }
  const trigger = new TriggerKeys(player, { attack: true }, new HeatedFirearm(firearmOf('flakvierling38')))
  for (let t = 0; t < 1 && miner.alive; t += dt) {
    trigger.update(dt)
    player.update(dt)
    scene.atGun()
  }
  assert.equal(miner.alive, false)
})
