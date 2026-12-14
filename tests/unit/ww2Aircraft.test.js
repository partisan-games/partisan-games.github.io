import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from './helpers/dom.js'

test('every pool plane in the catalogue flies there, holding its fire, its propellers on its nose ahead and its guns on it', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  // a plane's other markings, as the Do 17's of the NDH, are pictures of their own
  t.mock.method(THREE.TextureLoader.prototype, 'loadAsync', async() => new THREE.Texture())
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { aircraft: pool } = await import('/core3d/aircraft/derived/ww2Aircraft.js')
  const { aircraft } = await import('/catalog/stories/objects3d.js')
  const { loadedModel } = await import('/core3d/assets/models.js')
  const { default: GameClock } = await import('/core/runtime/GameClock.js')
  const { firearmOf } = await import('/core/gameplay/Firearm.js')
  const cleanup = []
  t.after(() => cleanup.reverse().forEach(fn => fn()))
  // the owner takes some planes out of the catalogue only, and they stay in the pool
  const stories = Object.entries(pool).map(([id, plane]) => [aircraft.find(story => story.id === `${id}-3d`), plane, `${id}-3d`])
    .filter(([story]) => story)
  assert.ok(stories.length > 0)
  for (const [story, plane, id] of stories) {
    const { description } = plane
    const stage = { controllers: [], session: { clock: new GameClock(), scope: { add: fn => cleanup.push(fn) } }, add() {}, addBehind() {} }
    const body = await story.create(stage)
    assert.ok(body.states.includes('attack'), id)
    assert.equal(body.state, 'idle', `${id} flies on at rest, holding its fire until told`)
    const mesh = loadedModel(description.model), box = new THREE.Box3().setFromObject(mesh, true)
    for (const name of description.propellerNames) {
      const propeller = new THREE.Box3().setFromObject(mesh.getObjectByName(name), true)
      assert.ok(propeller.max.z < box.min.z + .25 * (box.max.z - box.min.z), `${id}: ${name} on the nose`)
    }
    // the loader sizes a model by a quick box of its parts, which a part under a turned node swells: both He 111s
    // keep the real wingspan
    if (id.startsWith('he-111')) assert.ok(Math.abs(box.max.x - box.min.x - 22.6) < .3, `${id} spans ${(box.max.x - box.min.x).toFixed(2)} m`)
    const reach = box.clone().expandByScalar(.3)
    for (const { gun, rounds, at } of description.guns) {
      assert.ok(firearmOf(gun) && rounds > 0, `${id}: ${gun}`)
      for (const { ahead, up, side } of at) assert.ok(reach.containsPoint(new THREE.Vector3(side, up, -ahead)), `${id}: ${gun} on the plane`)
    }
  }

  const { parkedAircraft, parkedPose } = await import('/scenes/rajlovac/aircraftLayout.js')
  const { modelSize } = await import('/core3d/actor/characters/CharacterModel.js')
  const { default: BuildingModel } = await import('/core3d/actor/buildings/BuildingModel.js')
  const modelIds = { do17: 'do-17', ju87: 'ju-87-2', storch: 'storch' }
  const meshes = {}
  for (const [kind, id] of Object.entries(modelIds)) {
    const mesh = loadedModel(pool[id].description.model), size = modelSize(mesh)
    const body = { x: 0, y: size.height / 2, z: 0, size, alive: true }
    const { origin, pitch } = parkedPose(mesh, size.height)
    const view = new BuildingModel(body, { mesh, origin, random: () => 1 })
    view.mesh.rotation.set(pitch, 0, 0, 'YXZ')
    view.mesh.updateMatrixWorld(true)
    assert.ok(Math.abs(new THREE.Box3().setFromObject(view.mesh, true).min.y) < .01, `${kind} rests on the ground`)
    meshes[kind] = mesh
  }
  // each turned its own way, as the scene parks it; the box around the turned plane is a little larger than the plane
  const parkedBounds = parkedAircraft.map(({ kind, x, z, yaw = 0 }) => {
    const mesh = meshes[kind]
    mesh.rotation.y = yaw
    mesh.updateMatrixWorld(true)
    return new THREE.Box3().setFromObject(mesh, true).translate(new THREE.Vector3(x - mesh.position.x, 0, z - mesh.position.z))
  })
  const overlaps = []
  for (let i = 0; i < parkedBounds.length; i++)
    for (let j = i + 1; j < parkedBounds.length; j++) {
      const a = parkedBounds[i], b = parkedBounds[j]
      if (!(a.max.x <= b.min.x || b.max.x <= a.min.x || a.max.z <= b.min.z || b.max.z <= a.min.z)) overlaps.push([i + 1, j + 1])
    }
  assert.deepEqual(overlaps, [], 'parked aircraft do not overlap')
})
