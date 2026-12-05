import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import FrontSoldier, { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import Body from '/core/gameplay/bodies/Body.js'
import { requestModels } from '/core3d/assets/models.js'
import CoverSoldierModel, { coverSoldiers, far, flash, models, modelsOf } from '/core3d/actor/soldiers/CoverSoldierModel.js'

/** The model's files load from disk, its pictures as blank ones named by their files. */
function modelFiles(t) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = Object.assign(new THREE.Texture({ width: 64, height: 64 }), { name: url })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    // its other files lie beside it
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      url.slice(0, url.lastIndexOf('/') + 1))
  })
}

/** The flash's picture: four frames of 48 px in a row. */
const flashPicture = () => new THREE.Texture({ width: 192, height: 48 })

const run = (body, view, seconds, dt = 1 / 30) => {
  for (let t = 0; t < seconds; t += dt) {
    body.update(dt)
    view.update(dt)
  }
}

test('the 3D soldier runs to cover facing his way, crouches there, rises to fire at his target and falls where shot', async t => {
  modelFiles(t)
  await requestModels(models)
  const body = new FrontSoldier({ y: .9 })
  const view = new CoverSoldierModel(body, { flashPicture: flashPicture(), front: { x: 2, z: 10 } })
  assert.equal(view.clip, 'aim')
  body.moveTo({ x: 2, z: 0, cover: 1.2 })
  run(body, view, .1)
  assert.equal(view.clip, 'run')
  assert.ok(Math.abs(view.yaw) < 1e-9, 'he faces where he runs')
  run(body, view, 1)
  assert.equal(view.clip, 'crouch')
  assert.ok(Math.abs(view.yaw + Math.PI / 2) < .1, 'in cover he faces his front')
  const target = new Body({ x: 2, z: -10 })
  body.fireAt(target)
  view.update(0)
  assert.equal(view.clip, 'aim')
  assert.ok(Math.abs(view.yaw - Math.PI / 2) < .1, 'he faces his target')
  run(body, view, frontSoldier.aimTime + .1)
  assert.equal(view.clip, 'attack')
  body.shotsFired++
  view.update(1 / 30)
  assert.equal(view.flash.visible, true, 'his shot flashes')
  const muzzle = view.anim.muzzle.getWorldPosition(new THREE.Vector3())
  assert.ok(view.flash.getWorldPosition(new THREE.Vector3()).distanceTo(muzzle) < 1e-6, 'at his muzzle')
  assert.ok(muzzle.y > 1 && muzzle.y < 1.8, `the muzzle is at his shoulders, ${muzzle.y.toFixed(2)} m up`)
  body.ceaseFire()
  run(body, view, flash.seconds + .05)
  assert.equal(view.flash.visible, false, 'only for a moment')
  body.fireAt(target)
  run(body, view, frontSoldier.aimTime + .1)
  body.takeHit(body.health.maximum)
  view.update(0)
  assert.equal(view.clip, 'dead')
})

test('soldiers of one model wait in their aim each from his own point of the clip, and fire from its beginning', async t => {
  modelFiles(t)
  await requestModels(models)
  const [first, second] = [.25, .75].map(draw => {
    const random = t.mock.method(Math, 'random', () => draw)
    const view = new CoverSoldierModel(new FrontSoldier({ y: .9 }), { flashPicture: flashPicture() })
    random.mock.restore()
    return view
  })
  const { aim } = first.anim.actions, length = aim.getClip().duration
  assert.equal(first.clip, 'aim')
  assert.ok(Math.abs(aim.time - length / 4) < 1e-6 && Math.abs(second.anim.actions.aim.time - length * 3 / 4) < 1e-6,
    `${aim.time}, ${second.anim.actions.aim.time} of ${length}`)
  first.body.fireAt(new Body({ x: 0, z: -10 }))
  for (let i = 0; i < 300 && first.clip !== 'attack'; i++) run(first.body, first, 1 / 30)
  assert.ok(first.anim.actions.attack.time < .05, `${first.anim.actions.attack.time}`)
})

test('a soldier far from the viewer casts no shadow and moves his bones less often, and a fallen one lies still', async t => {
  modelFiles(t)
  await requestModels(models)
  const viewer = { x: 0, z: 0 }
  const body = new FrontSoldier({ x: far.distance + 10, y: .9 })
  const view = new CoverSoldierModel(body, { flashPicture: flashPicture(), viewer })
  const shadows = () => {
    const casting = []
    view.mesh.traverse(part => part.isMesh && casting.push(part.castShadow))
    return casting
  }
  const updates = t.mock.method(view.anim, 'update')
  for (let frame = 0; frame < far.frames * 4; frame++) view.update(1 / 30)
  assert.ok(shadows().every(cast => !cast))
  assert.equal(updates.mock.callCount(), 4)
  viewer.x = body.x
  run(body, view, 1 / 30)
  assert.ok(shadows().every(Boolean))
  body.takeHit(body.health.maximum)
  run(body, view, 5)
  const still = updates.mock.callCount()
  run(body, view, 1)
  assert.equal(updates.mock.callCount(), still)
})

test('the 3D soldier fighting from cover wears the feldgrau of the German rifleman, his catalog default', async t => {
  modelFiles(t)
  await requestModels(models)
  const view = new CoverSoldierModel(new FrontSoldier({ y: .9 }), { flashPicture: flashPicture() })
  const { map } = view.model.getObjectByProperty('isSkinnedMesh', true).material
  assert.ok(map.name.endsWith('/german-soldier-pixel-art/uniform-feldgrau-hair.webp'))
  assert.equal(map.magFilter, THREE.NearestFilter)
})

test('every soldier who fights from cover has each move of that fight, moving his own bones, and flinches at a hit', async t => {
  modelFiles(t)
  for (const [name, soldier] of Object.entries(coverSoldiers)) {
    await requestModels(modelsOf(soldier))
    const body = new FrontSoldier({ y: .9, health: 1000 })
    const view = new CoverSoldierModel(body, { flashPicture: flashPicture(), soldier })
    for (const move of ['run', 'crouch', 'aim', 'attack', 'hit', 'dead']) {
      const clip = view.anim.actions[move]?.getClip()
      assert.ok(clip?.duration > 0, `${name} ${move}`)
      assert.ok(clip.tracks.some(track => view.model.getObjectByName(track.name.split('.')[0])), `${name} ${move} moves his bones`)
    }
    body.takeHit(1)
    view.update(1 / 30)
    assert.equal(view.clip, 'hit', name)
    run(body, view, 1)
    assert.notEqual(view.clip, 'hit', `${name} fights on`)
  }
})

test('a miner kneels by the line with his charge before him, his hit box as tall as he kneels', async t => {
  modelFiles(t)
  t.mock.method(THREE.FileLoader.prototype, 'load', (url, onLoad) => {
    readFile(decodeURI(url.replace(/^\//, ''))).then(bytes => onLoad(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)))
  })
  const { default: makeMiner, modelsOf: minerModels } = await import('/core3d/actor/soldiers/Miner.js')
  await requestModels(minerModels(coverSoldiers.german))
  const { body, view } = makeMiner({ x: 6, z: 0, groundAt: () => 0, front: { x: 0, z: 0 }, flashPicture: flashPicture() })
  run(body, view, 1)
  assert.equal(view.clip, 'crouch')
  view.mesh.updateMatrixWorld(true)
  view.model.traverse(part => part.skeleton?.update())
  const figure = new THREE.Box3().setFromObject(view.model, true)
  const kneeling = figure.max.y - figure.min.y
  assert.ok(Math.abs(body.size.height - kneeling) < .2, `hit box ${body.size.height} m, kneeling ${kneeling.toFixed(2)} m`)
  assert.ok(Math.abs(body.y - body.size.height / 2) < 1e-9, 'his box stands on the ground')
})

test('every soldier behind cover is drawn in one run per material, each of his triangles kept', async t => {
  modelFiles(t)
  await requestModels(models)
  for (const [kind, soldier] of Object.entries(coverSoldiers)) {
    const view = new CoverSoldierModel(new FrontSoldier({ y: .9 }), { flashPicture: flashPicture(), soldier })
    view.model.traverse(part => {
      if (!part.isSkinnedMesh || !Array.isArray(part.material)) return
      const { groups } = part.geometry
      assert.equal(new Set(groups.map(({ materialIndex }) => materialIndex)).size, groups.length, kind)
    })
  }
})
