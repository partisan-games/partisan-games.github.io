import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { defence, nextSpeed, stretchAt } from '/scenes/ostrelj/defence.js'
import { models as enemyModels } from '/scenes/ostrelj/enemies.js'
import OstreljScene from '/scenes/ostrelj/Main.js'
import Ambushes from '/scenes/ostrelj/Ambushes.js'
import Fighters from '/scenes/ostrelj/Fighters.js'
import { figureOf, firstGroupModels, later } from '/scenes/ostrelj/men.js'
import { ostrelj } from '/scenes/ostrelj/settings.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { mira, wornModels } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { createPageElements } from '../../helpers/dom.js'

const dt = 1 / 30
const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]

test('the ambushes of the first ambush\'s riflemen come on any connection, the first firing after a ride of some seconds (owner), and the train stands short of another until its men have come', () => {
  const scene = Object.assign(Object.create(OstreljScene.prototype), { fighting: true, travel: ostrelj.camera.cut,
    speed: stretchAt(ostrelj.camera.cut).speed, fighters: { learned: {} }, enemies: [], tree: { done: true }, ui: { showMessage() {} } })
  scene.ambushes = Object.assign(new Ambushes(scene), { enemyAt: (man, at) => ({ man, at, body: { alive: true } }), engage() {} })
  let slowest = scene.speed
  const ride = seconds => {
    for (let t = 0; t < seconds; t += dt) {
      scene.speed = nextSpeed(scene.speed, scene.travel, dt, scene.stops())
      scene.travel += scene.speed * dt
      scene.ambushes.update()
      if (scene.travel < defence.groups[0].at - defence.open) slowest = Math.min(slowest, scene.speed)
    }
  }
  ride(1 / 30)
  const [first] = scene.ambushes.groups
  const second = scene.ambushes.groups.find(({ group }) => !scene.ambushes.ready(group))
  assert.ok(!first.opened, 'the first ambush holds its fire at the start')
  ride(20)
  assert.ok(first.enemies.length && first.opened, 'and fires after a ride')
  ride(150)
  assert.ok(slowest >= stretchAt(ostrelj.camera.cut).speed - .01, 'the train does not brake for it')
  assert.equal(scene.speed, 0)
  assert.ok(scene.travel < second.group.at - ostrelj.visibility.metres, `it stands at ${scene.travel}, short of the next ambush`)
  assert.equal(second.enemies, null, 'whose men have yet to come')
  scene.fighters.learned.fight = new Map()
  ride(5)
  assert.ok(second.enemies.length, 'it meets them once they have come')
  assert.ok(scene.speed > 0)

  scene.fighters.learned = {}
  Object.assign(scene, { travel: defence.water.at, speed: 0 })
  scene.ambushes.holdStation(dt)
  assert.equal(scene.ambushes.station.next, 0, 'no wave before its men have come')
  scene.fighters.learned.fight = new Map()
  scene.ambushes.holdStation(dt)
  assert.equal(scene.ambushes.station.next, 1)
})

test('the farewell\'s and the fight\'s clips and the enemies load after the start, a failed load is tried again, and every man learns them', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  let failing = true
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    // the slow connection drops the first request for the riders' push
    if (failing && url.includes('Pushing')) {
      failing = false
      throw new Error('dropped')
    }
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  // the men as the level loads them, the women's belt grenades and all
  const startModels = [...modelsOf(men.map(man => figureOf(man))), ...wornModels([mira]), ...firstGroupModels]
  const pathOf = ({ prefix = '', file }) => prefix + file
  const files = new Set(startModels.map(pathOf))
  // of the enemies only the first ambush's riflemen, who fire from the start
  assert.ok(firstGroupModels.some(model => pathOf(model).includes('german-lowpoly')))
  const afterStart = enemyModels.filter(model => !files.has(pathOf(model)))
  assert.ok(afterStart.some(model => pathOf(model).includes('chetnik-lowpoly'))
    && afterStart.some(model => pathOf(model).includes('stick-grenade')), 'the Chetniks and the bombers come after the start')
  const laterClips = Object.values(later).flatMap(({ clips }) => clips)
  assert.ok(men.every(man => laterClips.every(state => !(state in figureOf(man).model.animDict))), 'no later clip before it')
  await requestModels(startModels)

  const fighters = new Fighters({ session: { active: true }, add() {} })
  const rider = fighters.make({ ...ostrelj.riders[1][0], x: 0, z: 0 }, new THREE.Group(), 0)
  const greeter = fighters.make({ ...ostrelj.crowd[0], x: 0, z: 0 }, new THREE.Group(), 0)
  const { anim } = fighters.models.get(rider)
  assert.equal(anim.actions.push, undefined)
  assert.ok(rider.actions.hit > 0 && anim.actions.dead, 'he can be hit and fall from the start')

  fighters.loadLater('fight')
  await fighters.loading.fight
  assert.equal(fighters.learned.fight, undefined, 'not learned while a clip is missing')
  fighters.loadLater('fight')
  await fighters.loading.fight
  assert.ok(anim.actions.push && anim.actions.climb)
  enemyModels.forEach(model => assert.doesNotThrow(() => loadedModel(model)))

  fighters.loadLater('farewell')
  await fighters.loading.farewell
  assert.ok(greeter.actions.salute > 0 && greeter.actions.special > 0, 'the crowd salutes and waves')
  assert.equal(fighters.models.get(greeter).anim.actions.special, fighters.models.get(greeter).anim.actions.greet)

  // a fighters ended while its clips loaded teaches them no one
  const ended = new Fighters({ session: { active: false } })
  ended.loadLater('farewell')
  await ended.loading.farewell
  assert.equal(ended.learned.farewell, undefined)
})
