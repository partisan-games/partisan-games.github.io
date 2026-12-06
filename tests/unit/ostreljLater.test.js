import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { defence, nextSpeed, stretchAt } from '/scenes/ostrelj/defence.js'
import { models as enemyModels } from '/scenes/ostrelj/enemies.js'
import OstreljScene, { figureOf, firstGroupModels, later, ostrelj } from '/scenes/ostrelj/Main.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { danica, jela, mira, wornModels, zora } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { createPageElements } from './helpers/dom.js'

const dt = 1 / 30
const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]

test('the first ambush comes on any connection and fires after a ride of some seconds (owner), and the train stands short of the next until its men have come', () => {
  const scene = Object.assign(Object.create(OstreljScene.prototype), { fighting: true, travel: ostrelj.camera.cut,
    speed: stretchAt(ostrelj.camera.cut).speed, learned: {}, enemies: [], calls: [], tree: { done: true },
    ambushes: defence.groups.map(group => ({ group, enemies: null, opened: false })), station: { next: 0, lull: 0, enemies: [] },
    ui: { showMessage() {} }, engage() {} })
  scene.enemyAt = (man, at) => ({ man, at, body: { alive: true } })
  let slowest = scene.speed
  const ride = seconds => {
    for (let t = 0; t < seconds; t += dt) {
      scene.speed = nextSpeed(scene.speed, scene.travel, dt, scene.stops())
      scene.travel += scene.speed * dt
      scene.ambush()
      if (scene.travel < defence.groups[0].at - defence.open) slowest = Math.min(slowest, scene.speed)
    }
  }
  ride(1 / 30)
  const [first, second] = scene.ambushes
  assert.ok(!first.opened, 'the first ambush holds its fire at the start')
  ride(20)
  assert.ok(first.enemies.length && first.opened, 'and fires after a ride')
  ride(90)
  assert.ok(slowest >= stretchAt(ostrelj.camera.cut).speed - .01, 'the train does not brake for it')
  assert.equal(scene.speed, 0)
  assert.ok(scene.travel < second.group.at - ostrelj.visibility.metres, `it stands at ${scene.travel}, short of the next ambush`)
  assert.equal(second.enemies, null, 'whose men have yet to come')
  scene.learned.fight = new Map()
  ride(5)
  assert.ok(second.enemies.length, 'it meets them once they have come')
  assert.ok(scene.speed > 0)

  Object.assign(scene, { learned: {}, travel: defence.water.at, speed: 0 })
  scene.holdStation(dt)
  assert.equal(scene.station.next, 0, 'no wave before its men have come')
  scene.learned.fight = new Map()
  scene.holdStation(dt)
  assert.equal(scene.station.next, 1)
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
  const startModels = [...modelsOf(men.map(man => figureOf(man))), ...wornModels([danica, jela, mira, zora]), ...firstGroupModels]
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

  const scene = Object.assign(Object.create(OstreljScene.prototype), { session: { active: true }, learned: {}, loading: {},
    models: new Map(), figures: new Map(), crouches: new Map(), outfits: new Map(), add() {} })
  const rider = scene.fighter({ ...ostrelj.riders[1][0], x: 0, z: 0 }, new THREE.Group(), 0)
  const greeter = scene.fighter({ ...ostrelj.crowd[0], x: 0, z: 0 }, new THREE.Group(), 0)
  const { anim } = scene.models.get(rider)
  assert.equal(anim.actions.push, undefined)
  assert.ok(rider.actions.hit > 0 && anim.actions.dead, 'he can be hit and fall from the start')

  scene.loadLater('fight')
  await scene.loading.fight
  assert.equal(scene.learned.fight, undefined, 'not learned while a clip is missing')
  scene.loadLater('fight')
  await scene.loading.fight
  assert.ok(anim.actions.push && anim.actions.climb)
  enemyModels.forEach(model => assert.doesNotThrow(() => loadedModel(model)))

  scene.loadLater('farewell')
  await scene.loading.farewell
  assert.ok(greeter.actions.salute > 0 && greeter.actions.special > 0, 'the crowd salutes and waves')
  assert.equal(scene.models.get(greeter).anim.actions.special, scene.models.get(greeter).anim.actions.greet)

  // a scene ended while its clips loaded teaches them no one
  const ended = Object.assign(Object.create(OstreljScene.prototype), { session: { active: false }, learned: {}, loading: {},
    models: new Map(), figures: new Map() })
  ended.loadLater('farewell')
  await ended.loading.farewell
  assert.equal(ended.learned.farewell, undefined)
})
