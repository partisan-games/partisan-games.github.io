import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import GameSession from '/core/runtime/GameSession.js'
import { createLandPiece, firReach, showTracks } from '/scenes/ratweek/landscape.js'
import { trackModel } from '/core3d/actor/buildings/Railway.js'
import { trees, woodFir } from '/core3d/actor/nature/Tree.js'
import { createRoute, groundWidth, railwayAt, segmentLength, tunnel } from '/scenes/ratweek/route.js'
import { createPageElements } from '../../helpers/dom.js'

/** The Warplane scene's own steps on a stand-in of the scene, without a renderer. */
async function standIn(t, fields = {}) {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = Object.assign(new THREE.Texture(), { name: url })
    onLoad?.(texture)
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  await requestModels([trackModel, trees[woodFir].model])
  const { default: WarplaneScene } = await import('/scenes/ratweek/Main.js')
  const meshes = new Set()
  return Object.assign(Object.create(WarplaneScene.prototype), {
    travelled: 0, landPieces: [], grounds: [], landEnd: -260, buildings: [], score: 0, route: createRoute(1944),
    session: new GameSession(), player: { targets: [] }, ui: { showMessage() {} },
    addMesh: mesh => meshes.add(mesh), scene: { remove: mesh => meshes.delete(mesh) }, add() {},
    meshes, ...fields,
  })
}

test('the land of the route comes at the bomber in pieces, made ahead of it and taken away behind it', async t => {
  const scene = await standIn(t)
  scene.extendLand()
  assert.equal(scene.landPieces[0].group.position.z, 260, 'the first piece begins behind the plane')
  assert.ok(scene.landEnd >= 460)
  const [first] = scene.landPieces
  const { position, uv } = first.ground.geometry.attributes
  for (const i of [0, 333, position.count - 1]) {
    const x = position.getX(i), u = -260 - position.getZ(i)
    assert.ok(Math.abs(position.getY(i) - scene.route.heightAt(x, u)) < 1e-4, 'its ground at its height')
    assert.ok(Math.abs(uv.getX(i) - (.5 + x / groundWidth)) < 1e-6)
    assert.ok(Math.abs(uv.getY(i) - (u + 260) / 100) < 1e-6, 'its picture along it')
  }
  const { map } = first.ground.material
  const [, second] = scene.landPieces
  assert.notEqual(second.ground.material.map, map, 'each piece painted for its own ground')
  assert.equal(map.magFilter, THREE.NearestFilter)
  const color = (x, u) => {
    const { width, height, data } = map.image
    const at = (Math.floor((u + 260) / 100 * height) * width + Math.floor((.5 + x / groundWidth) * width)) * 4
    return [...data.slice(at, at + 3)]
  }
  const riverX = scene.route.riverAt(-200), hill = scene.route.valleyAt(-200).floor + 150
  assert.notDeepEqual(color(riverX, -200), color(hill, -200), 'the river bank and the hills in their own colours')
  let disposed = 0
  first.dispose = () => disposed++
  for (let step = 0; step < 100; step++) {
    scene.travelled += 10
    scene.moveLand(10)
  }
  assert.equal(disposed, 1, 'a piece left behind is taken away')
  assert.ok(!scene.meshes.has(first.group))
  assert.ok(scene.landPieces.every(piece => piece.to > scene.travelled - 260))
  assert.ok(scene.landEnd >= scene.travelled + 460, 'and the land goes on ahead')
  assert.deepEqual(scene.grounds, scene.landPieces.map(piece => piece.ground))
  assert.ok(scene.landPieces.length <= 9)
})

test('fir trees draw in a batch for each part of the fir per piece and keep their shared resources when a piece is removed', async t => {
  const scene = await standIn(t)
  scene.extendLand()
  const [first, second] = scene.landPieces
  const firstFirs = first.group.children.at(-1).children
  const secondFirs = second.group.children.at(-1).children
  assert.ok(firstFirs.length > 0)
  const place = new THREE.Matrix4(), middle = new THREE.Vector3()
  for (const { group } of scene.landPieces) {
    const [part] = group.children.at(-1).children
    part.geometry.computeBoundingBox()
    for (let i = 0; i < part.count; i++) {
      part.getMatrixAt(i, place)
      part.geometry.boundingBox.clone().applyMatrix4(place).getCenter(middle)
      assert.ok(Math.abs(middle.x) < firReach, `a fir stands off the ground, at x ${middle.x}`)
    }
  }
  const { count } = firstFirs[0]
  assert.ok(count > 1)
  firstFirs.forEach((mesh, i) => {
    assert.ok(mesh.isInstancedMesh && mesh.castShadow)
    assert.equal(mesh.count, count)
    assert.equal(mesh.instanceColor.count, count)
    assert.equal(mesh.geometry, secondFirs[i].geometry)
    assert.equal(mesh.material, secondFirs[i].material)
  })
  const disposeBatch = t.mock.method(firstFirs[0], 'dispose')
  const disposeGeometry = t.mock.method(firstFirs[0].geometry, 'dispose')
  const disposeMaterial = t.mock.method(firstFirs[0].material, 'dispose')
  first.dispose()
  assert.equal(disposeBatch.mock.callCount(), 1)
  assert.equal(disposeGeometry.mock.callCount(), 0)
  assert.equal(disposeMaterial.mock.callCount(), 0)
})

test('the track is drawn only as deep as it shows, none in the full fog', async t => {
  const scene = await standIn(t)
  scene.extendLand()
  const camera = new THREE.PerspectiveCamera()
  camera.position.set(0, 60, 0)
  camera.lookAt(0, 0, -100)
  camera.updateMatrixWorld()
  const fog = new THREE.Fog(0, 200, 320)
  const shown = scene.landPieces.map(({ group, tracks }) => {
    group.updateMatrixWorld(true)
    showTracks(tracks, camera, fog)
    return [group.position.z, tracks.visible]
  })
  assert.deepEqual(shown.find(([z]) => z === 60), [60, true], 'the piece under the plane is drawn')
  assert.ok(shown.some(([, visible]) => !visible), 'the last piece is in the full fog')
})

test('reading the height on the grid matches a vertical ray against the terrain', async t => {
  const scene = await standIn(t)
  scene.extendLand()
  const [piece] = scene.landPieces
  piece.group.position.z -= 37.5
  piece.group.updateMatrixWorld(true)
  const { groundAt } = worldQueries([piece.ground])
  for (const x of [-449, -271.3, -23.64, 0, 46.95, 277.19, 449])
    for (const depth of [.2, 2, 4, 5.7, 13.6, 41.9, 59.9, 99.8]) {
      const z = piece.group.position.z - depth
      assert.ok(Math.abs(piece.heightAt(x, z) - groundAt(x, z, 1000)) < 1e-4, `height at ${x}, ${z}`)
    }
  assert.equal(piece.heightAt(451, piece.group.position.z - 12), undefined)
  assert.equal(piece.heightAt(0, piece.group.position.z - 101), undefined)
})

test('a column drives north on its road, along the flight, and a hit vehicle stops', async t => {
  const scene = await standIn(t)
  const vehicle = () => ({ body: { alive: true, x: 0, z: -400 }, model: { mesh: new THREE.Object3D() }, drive: { u: 2500 } })
  const [moving, hit] = [vehicle(), vehicle()]
  hit.body.alive = false
  scene.buildings.push(moving, hit)
  scene.driveColumns(.5)
  assert.ok(moving.body.z < -400 && moving.drive.u > 2500, 'away from the bomber, north along the route')
  assert.equal(moving.body.x, scene.route.roadOn(moving.drive.u))
  assert.deepEqual([hit.body.z, hit.drive.u], [-400, 2500])
})

test('over the river a rocket strikes the water, not the bed under it', async t => {
  const scene = await standIn(t)
  scene.extendLand()
  const [piece] = scene.landPieces
  const z = piece.group.position.z - 30
  const x = Array.from({ length: 900 }, (_, i) => i - 450).reduce((deepest, x) => piece.heightAt(x, z) < piece.heightAt(deepest, z) ? x : deepest)
  assert.ok(piece.heightAt(x, z) < -1, 'the bed lies deep')
  assert.ok(Math.abs(piece.surfaceAt(x, z) + .3) < 1e-6, 'the water a little below the floor')
  assert.equal(piece.surfaceAt(x + 40, z), piece.heightAt(x + 40, z), 'the ground off the river')
})

test('what stands on the route comes into being in its order, segment by segment, once it nears the bomber, where it stands', async t => {
  const house = u => ({ kind: 'house', u, x: 50, width: 9, depth: 9, height: 8, turn: 0, facade: 0 })
  const segments = [[house(100), house(500)], [house(1100)]]
  const route = { segment: index => ({ things: segments[index] ?? [] }), forget() {} }
  const scene = await standIn(t, { route, landmarks: [], nextSegment: 0 })
  scene.addLandmarks()
  assert.equal(scene.buildings.length, 1, 'only what is near')
  assert.deepEqual([scene.buildings[0].body.x, scene.buildings[0].body.z], [50, -100])
  assert.equal(scene.player.targets[0], scene.buildings[0].body)
  scene.travelled = 200
  scene.addLandmarks()
  assert.equal(scene.buildings[1].body.z, -300)
  scene.travelled = 800
  scene.addLandmarks()
  assert.equal(scene.buildings[2].body.z, -300, 'and from the next segment on')
})

test('each destroyed kind scores its points, shown rising over it, a house costing them, and a station scores none', async t => {
  const written = []
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ({
    strokeText() {},
    fillText(text) {
      written.push({ text, color: this.fillStyle })
    },
  }))
  const scene = await standIn(t, { scoreMarks: [], add: mark => scene.meshes.add(mark.mesh), remove: mark => scene.meshes.delete(mark.mesh) })
  const body = kind => ({ kind, alive: false, x: 0, y: 5, z: -100, size: { height: 10 } })
  scene.buildings = ['factory', 'bridge', 'train', 'civil', 'building'].map(kind => ({ body: body(kind) }))
  scene.countDestroyed()
  assert.equal(scene.score, 50 + 40 + 30 - 20)
  scene.countDestroyed()
  assert.equal(scene.score, 100, 'each counts once')
  assert.deepEqual(written.map(({ text }) => text), ['+50', '+40', '+30', '−20'])
  assert.notEqual(written[3].color, written[0].color, 'the loss in its own colour')
  assert.equal(scene.scoreMarks[0].mesh.position.y, 10, 'over the top of what fell')

  for (const mark of scene.scoreMarks) mark.update(.5)
  scene.moveScoreMarks(20)
  assert.equal(scene.scoreMarks.length, 4)
  assert.equal(scene.scoreMarks[0].mesh.position.z, -80, 'they come at the plane with the ground')
  assert.ok(scene.scoreMarks[0].mesh.position.y > 10, 'and rise')
  for (const mark of scene.scoreMarks) mark.update(.5)
  scene.moveScoreMarks(0)
  assert.equal(scene.scoreMarks.length, 0, 'gone once faded')
  assert.equal(scene.meshes.size, 0)
})

test('the fighters come sooner the farther the bomber flies, never too soon', async() => {
  const { fighterWait } = await import('/scenes/ratweek/Main.js')
  assert.equal(fighterWait(500), 25)
  assert.equal(fighterWait(3000), 19)
  assert.equal(fighterWait(50000), 12)
})

test('a fleeing train runs on for its tunnel and is gone in it with its mark, scoring nothing, unless hit first', async t => {
  const scene = await standIn(t, { remove() {} })
  const train = (u, alive = true) => ({ body: { kind: 'fleeing-train', alive, x: 0, z: -100, size: { width: 40 } },
    model: { mesh: { rotation: { y: 0 } }, end() {} }, flight: { u, tunnel: u + 20 }, mark: {} })
  const fleeing = train(500), hit = train(500, false)
  scene.buildings = [fleeing, hit]
  scene.addMesh(fleeing.mark)
  scene.player.targets = [fleeing.body, hit.body]
  scene.driveTrains(1)
  assert.equal(fleeing.body.z, -100 - tunnel.speed, 'it runs ahead along the railway')
  assert.equal(fleeing.body.x, railwayAt(500 + tunnel.speed))
  assert.equal(hit.body.z, -100, 'a hit one stops')
  assert.deepEqual(scene.buildings, [fleeing, hit], 'short of the tunnel it runs on')
  scene.driveTrains(1)
  assert.deepEqual(scene.buildings, [hit], 'in the tunnel it is gone')
  assert.deepEqual(scene.player.targets, [hit.body])
  assert.ok(!scene.meshes.has(fleeing.mark), 'its mark goes with it')
  assert.equal(scene.score, 0)
})

test('the railway goes into the tunnel between its two mouths', async t => {
  const scene = await standIn(t)
  const [{ mouth, end }] = scene.route.tunnels(0, 5 * segmentLength)
  const piece = createLandPiece(scene.route, mouth - 50, end + 50)
  const portals = piece.group.children.filter(part => part.isGroup && part !== piece.tracks && part.children.length === 2)
  assert.deepEqual(portals.map(({ position }) => Math.round(-position.z)), [50, 50 + end - mouth])
  const place = new THREE.Matrix4(), at = new THREE.Vector3()
  const [rails] = piece.tracks.children
  for (let i = 0; i < rails.count; i++) {
    rails.getMatrixAt(i, place)
    const u = mouth - 50 - at.setFromMatrixPosition(place).z
    assert.ok(u < mouth + 4 || u > end - 4, `no track under the spur, at ${Math.round(u)}`)
  }
})

test('a gun the bomber has passed fires after it only half as far along the ground', async t => {
  const { default: Tower } = await import('/core/gameplay/bodies/buildings/Tower.js')
  const scene = await standIn(t, { camera: { position: { z: 16 } } })
  const plane = { x: 0, y: 60, z: 0, alive: true }
  scene.player = { ...scene.player, ...plane, targets: [] }
  const gun = new Tower({ clock: scene.session.clock, targets: [scene.player], y: 5, size: { length: 4, height: 10, width: 4 } })
  gun.z = -1
  scene.buildings = [{ body: gun, model: {} }]
  const reach = Math.sqrt(gun.gun.range ** 2 - 55 ** 2)
  scene.moveBuildings(2)
  assert.ok(gun.target, 'overhead it fires')
  scene.moveBuildings(reach * .5 - 4)
  assert.ok(gun.target, 'and a little way after')
  scene.moveBuildings(8)
  assert.equal(gun.target, null, 'not past half its reach')
})
