import test from 'node:test'
import assert from 'node:assert/strict'
import EngineSound, { gearedTone, revs } from '/core3d/physics/EngineSound.js'

const vehicle = () => ({ sounds: [], engineForce: 0, maxEngineForce: 100, speed: 0, maxSpeed: 20, mesh: { position: { x: 0, y: 0, z: 0 } } })

test('an engine grows louder with the throttle and is heard from its vehicle', () => {
  const car = vehicle()
  const engine = new EngineSound(car, 'engine-6000.mp3', { volume: { idle: .15, full: .35 } })
  assert.deepEqual(car.sounds, [engine.sound])
  engine.update(.1)
  assert.equal(engine.sound.volume, .15)
  car.engineForce = -50
  engine.update(.1)
  assert.ok(Math.abs(engine.sound.volume - .25) < 1e-9)
  assert.equal(engine.sound.pitch, 1, 'without a tone it keeps the recording\'s pitch')
})

test('a geared engine climbs through each gear and drops its note at a change', () => {
  assert.equal(revs(0, false), gearedTone.idle)
  assert.equal(revs(0, true), gearedTone.idle + gearedTone.load)
  assert.ok(revs(.19, false) > revs(.1, false))
  assert.ok(revs(.21, false) < revs(.19, false), 'second gear starts low again')
  assert.equal(revs(2, false), gearedTone.high)
})

test('the note follows the revs gradually', () => {
  const car = vehicle()
  const engine = new EngineSound(car, 'engine-diesel.mp3', { volume: { idle: .8, full: 1 }, tone: gearedTone })
  assert.equal(engine.sound.pitch, gearedTone.idle)
  Object.assign(car, { speed: 20, engineForce: 100 })
  engine.update(1 / 60)
  const wanted = revs(1, true)
  assert.ok(engine.sound.pitch > gearedTone.idle && engine.sound.pitch < wanted)
  for (let i = 0; i < 60; i++) engine.update(1 / 60)
  assert.ok(Math.abs(engine.sound.pitch - wanted) < 1e-3)
})
