import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../helpers/dom.js'

test('the shared Renault view animates only its belts and freezes, reverses and steers them', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const { description } = await import('/core3d/actor/derived/Tank.js')
  const file = readFileSync('assets/models/tank/renault-ft/model.glb')
  const { scene: original } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
  const mesh = original.getObjectByName('GUN_FT17P_LP')
  const body = new Character()
  const view = new CharacterModel(body, { mesh: original, partMotion: description.partMotion })
  const animated = view.mesh.getObjectByName(mesh.name)
  assert.deepEqual(animated.geometry.attributes.position.array, mesh.geometry.attributes.position.array)
  assert.deepEqual(animated.geometry.groups.map(({ count }) => count), [870, 270, 270, 804])
  const originalUV = mesh.geometry.attributes.uv
  const animatedUV = animated.geometry.attributes.uv
  assert.equal(animatedUV.getX(200), originalUV.getX(200))
  assert.notEqual(animatedUV.getX(510), originalUV.getX(510))
  const [, left, right] = animated.material
  const phases = () => [left.map.offset.x, right.map.offset.x]
  assert.deepEqual(phases(), [0, 0])
  body.setState('move')
  body.update(.016)
  view.update(.016)
  const forward = phases()
  assert.equal(forward[0], forward[1])
  assert.notEqual(forward[0], 0)
  view.update(.016)
  assert.deepEqual(phases(), forward)
  body.x = 0
  view.update(.016)
  assert.ok(phases().every(phase => Math.min(phase, 1 - phase) < 1e-9))
  body.yaw = .03
  view.update(.016)
  const [a, b] = phases()
  assert.ok(a > 0 && b > 0)
  assert.ok(Math.abs(a + b - 1) < 1e-9)
  assert.notEqual(mesh.material, animated.material[0])
  assert.equal(mesh.material.map, animated.material[0].map, 'damage material keeps the original armor texture')
  view.end()
})

test('the Renault turns its turret and raises its gun, cut from the FBX where they stood', async() => {
  createPageElements()
  const read = path => {
    const file = readFileSync(path)
    return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)
  }
  const fbx = new FBXLoader().parse(read('assets/models/tank/renault-ft/textured.fbx'), '')
  const { scene } = await new GLTFLoader().parseAsync(read('assets/models/tank/renault-ft/model.glb'), '')
  const turret = scene.getObjectByName('turret')
  const gun = turret.getObjectByName('gun')
  assert.ok(gun.getObjectByName('muzzle'))
  assert.deepEqual(gun.userData.elevation, [-16, 20])
  const corners = object => new Box3().setFromObject(object, true)
  const parts = ['GUN_FT17P_LP', 'turret', 'gun'].map(name => scene.getObjectByName(name).geometry.attributes.position.count)
  assert.deepEqual(parts, [2214, 240, 294])
  assert.ok(corners(scene).min.distanceTo(corners(fbx).min) < 1e-3 && corners(scene).max.distanceTo(corners(fbx).max) < 1e-3)
  // the gun points along +z, as its muzzle stands, and is drawn green and steel as its picture halves are
  assert.ok(gun.getObjectByName('muzzle').position.z > 0)
  const { description } = await import('/core3d/actor/derived/Tank.js')
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const view = new CharacterModel(new Character(), { mesh: scene, partMotion: description.partMotion })
  const hull = view.mesh.getObjectByName('GUN_FT17P_LP')
  for (const name of ['turret', 'gun']) {
    const piece = view.mesh.getObjectByName(name)
    assert.equal(piece.material.length, 2)
    assert.equal(piece.material[0].map, hull.material[0].map)
  }
  view.end()
})
