import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../helpers/dom.js'
import * as partNames from '/core3d/assets/partNames.js'

/** How far, in degrees, a propeller's shaft (the axis along which its blades spread least) is from level. */
function shaftTilt(propeller) {
  const points = []
  propeller.updateWorldMatrix(true, true)
  propeller.traverse(part => {
    const position = part.geometry?.attributes.position
    for (let i = 0; i < (position?.count ?? 0); i++) points.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(part.matrixWorld))
  })
  const middle = points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(points.length)
  // the blades, not a hub dense with corners, show the plane they turn in
  const reach = Math.max(...points.map(p => p.distanceTo(middle)))
  const blades = points.filter(p => p.distanceTo(middle) > reach / 2)
  const center = blades.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(blades.length)
  const spread = new THREE.Matrix3().set(0, 0, 0, 0, 0, 0, 0, 0, 0)
  for (const p of blades) {
    const d = p.clone().sub(center).toArray()
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) spread.elements[a * 3 + b] += d[a] * d[b]
  }
  // the smallest eigenvector of the spread, by power iteration on trace·I − spread
  const trace = spread.elements[0] + spread.elements[4] + spread.elements[8]
  const shifted = new THREE.Matrix3().set(trace, 0, 0, 0, trace, 0, 0, 0, trace)
  shifted.elements.forEach((value, i) => {
    shifted.elements[i] = value - spread.elements[i]
  })
  const shaft = new THREE.Vector3(1, 1, 1)
  for (let i = 0; i < 500; i++) shaft.applyMatrix3(shifted).normalize()
  // two blades spread along one line only, and any axis square to it spreads them least: the shaft is then the one
  // square to the blades nearest the line of flight
  const line = new THREE.Vector3(1, 1, 1)
  for (let i = 0; i < 500; i++) line.applyMatrix3(spread).normalize()
  const along = v => v.clone().applyMatrix3(spread).dot(v)
  const most = along(line), least = along(shaft)
  if (trace - most - least < .2 * most) shaft.set(0, 0, 1).addScaledVector(line, -line.z).normalize()
  return Math.asin(Math.abs(shaft.y)) * 180 / Math.PI
}

/** How far ahead of a propeller's box, in its size, a part that does not turn reaches within the box's outline. */
function standingAhead(mesh, propeller, names) {
  const turning = new Set()
  for (const name of names) mesh.getObjectByName(name).traverse(part => turning.add(part))
  const point = new THREE.Vector3()
  let front = Infinity
  mesh.updateWorldMatrix(true, true)
  mesh.traverse(part => {
    if (!part.isMesh || turning.has(part)) return
    const { position } = part.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(part.matrixWorld)
      const within = point.x > propeller.min.x && point.x < propeller.max.x && point.y > propeller.min.y && point.y < propeller.max.y
      if (within) front = Math.min(front, point.z)
    }
  })
  return (propeller.min.z - front) / propeller.getSize(point).length()
}

/** How far apart, in the spinner's reach, the middles of its slices across the line of flight lie: 0 for a round one. */
function spinnerLean(spinner) {
  const { position } = spinner.geometry.attributes
  const points = []
  for (let i = 0; i < position.count; i++) points.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(spinner.matrixWorld))
  const front = Math.min(...points.map(p => p.z)), length = Math.max(...points.map(p => p.z)) - front
  const middles = []
  for (let slice = 0; slice < 8; slice++) {
    const inside = points.filter(p => Math.min(7, Math.floor((p.z - front) / length * 8)) === slice)
    if (inside.length < 3) continue
    const box = new THREE.Box3().setFromPoints(inside)
    middles.push(box.getCenter(new THREE.Vector3()).setZ(0))
  }
  const reach = new THREE.Box3().setFromPoints(points).getSize(new THREE.Vector3())
  return Math.max(...middles.map(a => Math.max(...middles.map(b => a.distanceTo(b))))) / Math.max(reach.x, reach.y)
}

/**
 * How far, in its propeller's reach, the middle of a spinner lies across the shaft from the point its propeller turns
 * about: the origin of the propeller's node, unless the game sets a pivot where that lies beside the blades' middle.
 */
function spinnerOff(propeller, spinner) {
  const reach = new THREE.Box3().setFromObject(propeller, true).getSize(new THREE.Vector3()).length()
  const middle = new THREE.Box3().setFromObject(spinner, true).getCenter(new THREE.Vector3())
  const origin = propeller.getWorldPosition(new THREE.Vector3())
  const off = Math.hypot(middle.x - origin.x, middle.y - origin.y) / reach
  // WarplaneModel turns one farther off about a pivot at the blades' middle
  return off < .02 ? off : 0
}

const levelled = new Set(['he-111-3d', 'he-111-b-3d', 'blenheim-iv-3d', 'hs-123-52a13-3d', 'c-200-3d', 'c-202-3d', 'c-205-3d',
  'sm-79-3d', 'ju-86-3d', 'w-34-3d', 'a-20-3d', 'b-26-3d'])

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
  const { aircraft: pool } = await import('/core3d/actor/aircraft/ww2Aircraft.js')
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
    const propellerNames = partNames.propellerNamesOf(mesh)
    for (const name of propellerNames) {
      const propeller = new THREE.Box3().setFromObject(mesh.getObjectByName(name), true)
      // in the front third: the outer engines of a four-engined bomber, as the Halifax's, sit 27 % of its length back
      assert.ok(propeller.max.z < box.min.z + (box.max.z - box.min.z) / 3, `${id}: ${name} on the nose`)
      // a model built standing on the ground flies nose up; these were levelled with glb-level-propeller.mjs
      const tilt = levelled.has(id) ? shaftTilt(mesh.getObjectByName(name)) : 0
      assert.ok(tilt < 3, `${id}: ${name} turns about a level shaft, not one tilted ${tilt.toFixed(1)}° as a plane on the ground`)
      // the blades turn, not some small part behind them that a model's node took for its propeller
      const ahead = standingAhead(mesh, propeller, propellerNames)
      assert.ok(ahead < .2, `${id}: a still part stands ${ahead.toFixed(2)} of ${name}'s size ahead of it, as blades left unturned`)
      mesh.getObjectByName(name).traverse(part => {
        if (!/^Spinner/.test(part.name) || !part.isMesh) return
        const off = spinnerOff(mesh.getObjectByName(name), part)
        assert.ok(off < .005, `${id}: ${part.name} turns about a point ${off.toFixed(3)} of its propeller's reach beside its middle, wobbling`)
        const lean = spinnerLean(part)
        assert.ok(lean < .05, `${id}: ${part.name} is round about one shaft, not off it by ${lean.toFixed(2)} of its reach, wobbling`)
      })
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
  const modelIds = { do17: 'do-17', ju87: 'ju-87-lowpoly-2', storch: 'storch' }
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
