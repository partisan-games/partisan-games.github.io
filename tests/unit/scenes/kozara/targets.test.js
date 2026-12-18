import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Land } from '/scenes/kozara/land.js'
import { armoredTrain, batteryAt, battery, Column, column, convoy, RailTarget } from '/scenes/kozara/targets.js'
import KozaraScene from '/scenes/kozara/Main.js'

const metresPerLat = 111320
// flat land 2 km square, 100 m high
const land = new Land({ west: 16, south: 45, north: 45 + 2000 / metresPerLat, cols: 21, rows: 21, cell: 100 },
  new Int16Array(21 * 21).fill(100))
const lonPerMetre = 1 / (metresPerLat * Math.cos((45 + 1000 / metresPerLat) * Math.PI / 180))

test('a battery stands on the ground in a line across its aim, turned to it', () => {
  const guns = batteryAt(land, { lat: 45 + 1000 / metresPerLat, lon: 16 + 1000 * lonPerMetre },
    { lat: 45 + 1000 / metresPerLat, lon: 16 + 1900 * lonPerMetre })
  assert.equal(guns.length, battery.count)
  for (const gun of guns) {
    assert.equal(gun.y, 100)
    assert.ok(Math.abs(gun.yaw) < 1e-6, 'aimed east')
    assert.ok(Math.abs(gun.x - guns[0].x) < 1e-6, 'side by side, across the aim')
  }
})

test('a hand bomb wrecks the gun it bursts by, and not one a battery\'s width off', () => {
  const [near, , , far] = batteryAt(land, { lat: 45 + 1000 / metresPerLat, lon: 16 + 1000 * lonPerMetre },
    { lat: 45 + 1000 / metresPerLat, lon: 16 + 1900 * lonPerMetre })
  KozaraScene.prototype.bombed.call({ targets: [near, far] }, { x: near.x + 2, y: 100, z: near.z })
  assert.ok(!near.alive, 'wrecked')
  assert.ok(far.alive, 'untouched')
})

test('a column drives on along its road, each vehicle behind the one ahead, and stops behind a wreck and at the end', () => {
  const from = { lat: 45 + 1000 / metresPerLat, lon: 16 + 100 * lonPerMetre }
  const to = { lat: 45 + 1000 / metresPerLat, lon: 16 + 1900 * lonPerMetre }
  const road = new Column(land, from, to)
  const [head, second, third] = road.vehicles
  road.update(10)
  assert.ok(Math.abs(head.travelled - column.speed * 10) < 1e-6, 'the head drives on')
  assert.ok(Math.abs(head.x - second.x - column.apart) < 1e-6 && second.yaw === head.yaw, 'the next keeps its distance')
  assert.equal(head.y, 100, 'on the ground')
  second.takeHit(1e6)
  road.update(10)
  assert.ok(third.travelled <= second.travelled - column.apart + 1e-6, 'stopped behind the wreck')
  road.update(1000)
  assert.ok(Math.abs(head.travelled - road.length) < 1e-6, 'and the head at the road\'s end')
})

test('the riflemen of the convoy walk on both edges of the road behind their vehicle, and a fallen one stays', () => {
  const from = { lat: 45 + 1000 / metresPerLat, lon: 16 + 100 * lonPerMetre }
  const to = { lat: 45 + 1000 / metresPerLat, lon: 16 + 1900 * lonPerMetre }
  const road = new Column(land, from, to, { order: ['halftrack', 'opel'], escort: convoy.escort })
  const [halftrack, truck] = road.vehicles
  assert.ok(halftrack.armed && !truck.armed, 'only the half-track fires')
  assert.equal(road.riflemen.length, 2 * convoy.escort.behind.length * 2)
  const [first, second] = road.riflemen
  road.update(10)
  assert.ok(Math.abs(halftrack.x - first.x - convoy.escort.behind[0]) < 1e-6, 'behind his vehicle, walking on with it')
  assert.ok(Math.abs(Math.abs(first.z - second.z) - 2 * convoy.escort.aside) < 1e-6 && first.x === second.x, 'a pair, one on each edge')
  first.takeHit(1e6)
  const fallen = first.x
  road.update(10)
  assert.equal(first.x, fallen, 'the fallen one stays')
  assert.ok(second.x > fallen, 'the other walks on')
})

test('the armoured train runs along its line, on the ground, and stops wrecked and at the end', () => {
  const from = { lat: 45 + 1000 / metresPerLat, lon: 16 + 100 * lonPerMetre }
  const to = { lat: 45 + 1000 / metresPerLat, lon: 16 + 1900 * lonPerMetre }
  const train = new RailTarget(land, from, to, { length: 60, width: 3, height: 4 })
  const { x } = train
  train.update(10)
  assert.ok(Math.abs(train.x - x - armoredTrain.speed * 10) < 1e-6, 'east along the line')
  assert.equal(train.y, 100)
  assert.equal(train.bulletShare, 0, 'bullets do not hurt it')
  train.takeHit(train.health.maximum)
  const wrecked = train.x
  train.update(10)
  assert.equal(train.x, wrecked, 'a wreck stays')
  const run = new RailTarget(land, from, to, { length: 60, width: 3, height: 4 })
  run.update(1000)
  assert.ok(Math.abs(run.travelled - run.length) < 1e-6, 'it stops where the line ends')
})

test('the whole armoured train is grey: its engine and tender bare of their camouflage, in Dunkelgrau', async() => {
  const { armoredTrain, armoredTrainOn } = await import('/scenes/kozara/targets.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { modelsOf } = await import('/core3d/actor/derived/Train.js')
  await requestModels(modelsOf(armoredTrain.cars))
  const land = { place: ({ x, z }) => ({ x, z }), heightAt: () => 0 }
  const { view } = armoredTrainOn(land, { x: 0, z: 0 }, { x: 1000, z: 0 })
  const pictured = []
  view.mesh.traverse(part => {
    if (part.isMesh && part.material.map && part.material.name !== 'Markings') pictured.push(part.material.name)
  })
  assert.deepEqual(pictured, [])
})

test('the armoured train fires only once a turret has laid its gun on the plane', async() => {
  const { armoredTrain, armoredTrainOn } = await import('/scenes/kozara/targets.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { modelsOf } = await import('/core3d/actor/derived/Train.js')
  await requestModels(modelsOf(armoredTrain.cars))
  const land = { place: ({ x, z }) => ({ x, z }), heightAt: () => 0 }
  const { view } = armoredTrainOn(land, { x: 0, z: 0 }, { x: 1000, z: 0 })
  view.target = { x: -300, y: 120, z: 400 }
  assert.equal(view.laid(), false, 'not with its guns turned away')
  for (let i = 0; i < 300; i++) view.update(.1, 0)
  assert.ok(view.laid(), 'once turned to it')
})
