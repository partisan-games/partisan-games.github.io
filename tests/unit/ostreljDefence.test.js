import { test } from 'node:test'
import assert from 'node:assert/strict'
import { creekAt, defence, gradeAt, menOf, nextSpeed, stretchAt } from '/scenes/ostrelj/defence.js'
import OstreljScene from '/scenes/ostrelj/Main.js'
import Ambushes from '/scenes/ostrelj/Ambushes.js'
import { ostrelj } from '/scenes/ostrelj/settings.js'

const dt = 1 / 30

/** Runs the train from `travel` at `speed` for `seconds` towards `stops`, giving where it ends and how fast. */
const run = (seconds, stops = [], from = 0, at = 0) => {
  let travel = from, speed = at
  for (let t = 0; t < seconds; t += dt) {
    speed = nextSpeed(speed, travel, dt, stops)
    travel += speed * dt
  }
  return { travel, speed }
}

test('the train gathers speed to its stretch\'s and slows up the plateau', () => {
  assert.equal(run(20).speed, stretchAt(0).speed)
  const { from } = defence.stretches.find(({ name }) => name === 'plateau')
  const climbing = run(30, [], from + 10, 9)
  assert.equal(climbing.speed, stretchAt(from + 10).speed)
})

test('the train stands at a stop down the line and not past it', () => {
  const { at } = defence.water
  const { travel, speed } = run(120, [at], at - 200, 6)
  assert.equal(speed, 0)
  assert.ok(travel <= at && travel > at - 2, `stood at ${travel.toFixed(1)}`)
})

/** When the fight has the train run past each place down the line, from where the late fighter takes the gun. */
function timeline() {
  const { groups, water } = defence
  let { cut: travel } = ostrelj.camera, time = 0
  let { speed } = stretchAt(travel)
  const opens = [], lasts = [], running = {}
  while (travel < water.at - 1) {
    speed = nextSpeed(speed, travel, dt, [water.at])
    travel += speed * dt
    time += dt
    running[stretchAt(travel).name] = (running[stretchAt(travel).name] ?? 0) + dt
    groups.forEach((group, i) => {
      opens[i] ??= travel >= group.at - defence.open ? time : undefined
      lasts[i] ??= travel >= Math.max(...menOf(group).map(({ at }) => at)) ? time : undefined
    })
  }
  return { opens, lasts, running }
}

test('the first group opens fire after a few seconds of the ride (owner), and the next after a calm of 10 to 20 seconds', () => {
  const { opens, lasts } = timeline()
  assert.ok(opens[0] >= 10 && opens[0] <= 16, `first at ${opens[0].toFixed(1)} s`)
  for (let i = 1; i < opens.length; i++) {
    const calm = opens[i] - lasts[i - 1]
    assert.ok(calm >= 10 && calm <= 20, `calm before group ${i}: ${calm.toFixed(1)} s`)
  }
})

test('up to the cut each stretch has more enemies a minute than the one before', () => {
  const { running } = timeline()
  const men = {}
  for (const group of defence.groups) men[stretchAt(group.at).name] = (men[stretchAt(group.at).name] ?? 0) + group.men.length
  const rates = ['forest', 'plateau', 'cut'].map(name => men[name] / running[name] * 60)
  assert.ok(rates[0] < rates[1] && rates[1] < rates[2], rates.map(rate => rate.toFixed(1)).join(' < '))
})

test('the forest\'s enemies wait close to the line, at the edge of the firs, 12 to 30 metres from it', () => {
  const forest = defence.groups.filter(group => stretchAt(group.at).name === 'forest').flatMap(group => group.men)
  assert.ok(forest.length && forest.every(({ x }) => Math.abs(x) >= 12 && Math.abs(x) <= 30))
})

test('the line climbs steadily up the plateau and runs on at its height', () => {
  const { from, to } = defence.stretches.find(({ name }) => name === 'plateau')
  for (let travel = from; travel < to; travel += 10) assert.ok(gradeAt(travel + 10) > gradeAt(travel))
  assert.equal(gradeAt(to + 100), defence.grade.rise)
})

/** The station's part of the scene, the train standing at the water, its enemies stood in by bodies. */
function station() {
  const scene = Object.assign(Object.create(OstreljScene.prototype), { speed: 0, travel: defence.water.at - .5,
    tree: { done: true }, fighters: { learned: { fight: new Map() } }, ui: { showMessage: () => {} } })
  scene.ambushes = Object.assign(new Ambushes(scene), { enemyAt: (man, at) => ({ man, at, body: { alive: true } }), engage: () => {} })
  return scene
}

test('the train holds at the water until it is watered and every wave of the station has fallen', () => {
  const scene = station()
  const { water, station: { waves, lull } } = defence
  const hold = seconds => {
    for (let t = 0; t < seconds; t += dt) scene.ambushes.holdStation(dt)
  }
  hold(water.seconds + 1)
  assert.equal(scene.ambushes.watered, true)
  assert.equal(scene.ambushes.station.next, 1, 'the first wave came as it stood, and the next waits for it to fall')
  assert.ok(scene.stops().includes(water.at))
  for (let wave = 1; wave <= waves.length; wave++) {
    for (const { body } of scene.ambushes.station.enemies) body.alive = false
    hold(lull - .5)
    if (wave < waves.length) {
      assert.equal(scene.ambushes.station.next, wave, 'the next wave waits out the lull')
      hold(1)
      assert.equal(scene.ambushes.station.next, wave + 1)
    }
  }
  assert.equal(scene.stops().includes(water.at), false, 'it leaves once all have fallen')
})

test('the creek runs under the bridge only, its bed as deep as the bridge stands over it', () => {
  const { at, depth, outer } = defence.creek
  assert.equal(creekAt(at), depth)
  assert.equal(creekAt(at - outer), 0)
  assert.equal(creekAt(at + outer), 0)
  for (const { from, to } of defence.cuts) assert.ok(at - outer > to || at + outer < from, 'the creek is out of the cuts')
})
