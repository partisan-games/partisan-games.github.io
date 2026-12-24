import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from '../helpers/dom.js'
import { motionFilesFromDisk } from '../helpers/motions.js'
import { germanGuns, ownFirst, partisanGuns, titoGuns } from '/core3d/actor/derived/ww2/weaponPackages.js'
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import * as weaponModels from '/core3d/actor/weaponModels.js'

test('each army has its package of guns as the owner set it, each a held model and the real gun it is', () => {
  assert.deepEqual(partisanGuns.map(({ name }) => name), ['Kar98k', 'Berthier', 'Mosin-Nagant', 'MP40', 'Sten', 'MG 42',
    'MG 34', 'Bren', 'Parabellum', 'Nagan'])
  assert.deepEqual(germanGuns.map(({ name }) => name), ['Kar98k', 'MP40', 'MG 34', 'MG 42', 'Parabellum'])
  const models = Object.values(weaponModels)
  for (const gun of [...partisanGuns, ...germanGuns]) {
    assert.ok(models.includes(gun.model), gun.name)
    assert.ok(weaponStatistics[gun.firearm], gun.name)
  }
  // a gun whose model names its firearm is the same gun in both
  assert.ok(partisanGuns.every(({ model, firearm }) => !model.firearm || model.firearm === firearm))
})

test('every partisan and German soldier of the catalogue offers his army\'s package, his own gun first', async() => {
  createPageElements()
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const { groupOf } = await import('/catalog/catalog.js')
  const kind = { id: 'drugi-svetski-rat-3d', stories: ww2 }
  const packs = { Partizani: partisanGuns, Nemci: germanGuns }
  const soldiers = ww2.filter(story => packs[groupOf(kind, story)[1]])
  // Tito holds no gun of his own; his package is the partisans' after his own pistols (owner); Milka's low-poly body is
  // the refugee woman's, with no arms (owner)
  const own = { 'marsal-tito-3d': titoGuns, 'partizanka-milka-lowpoly-3d': [] }
  assert.ok(soldiers.length > 15)
  for (const story of soldiers) {
    const { twoHandedWeapon, rightHandWeapon } = story.block.description ?? {}
    const offered = story.weapons?.map(({ value }) => value).filter(value => value?.model) ?? []
    const expected = own[story.id] ?? ownFirst(packs[groupOf(kind, story)[1]], twoHandedWeapon ?? rightHandWeapon)
    assert.equal(offered.length, expected.length, story.id)
    assert.ok(offered.every((gun, index) => gun === expected[index]), story.id)
  }
})

test('a soldier of the catalogue holds a pistol of his package in his right hand alone, and a rifle in both', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  for (const Loader of [GLTFLoader, FBXLoader]) t.mock.method(Loader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    return Loader === GLTFLoader ? new Loader().parseAsync(buffer, '') : new Loader().parse(buffer, '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  // one of the infantry, a figure of a woman, and one made of a module
  for (const id of ['partizan-jednostavan-model-3d', 'partizanka-mira-3d', 'nemacki-strelac-lowpoly-3d']) {
    const story = ww2.find(each => each.id === id)
    for (const [gunId, inBothHands] of [['luger', false], ['kar98k', true]]) {
      const gun = story.weapons.find(weapon => weapon.id === gunId).value
      const views = []
      const stage = { add: (...items) => views.push(...items.filter(item => item.anim)),
        meshOf: block => views.find(({ body }) => body === block)?.mesh,
        session: { scope: { add() {} } }, scene: new THREE.Scene(), children: [] }
      await story.create(stage, 1, story.looks?.[0]?.value, gun)
      const [view] = views
      const name = `${id} with ${gunId}`
      assert.equal(Boolean(view.anim.grip), inBothHands, name)
      assert.equal(Boolean(view.anim.rightHandWeapon?.parent), !inBothHands, name)
      assert.ok(view.actions.idle && view.actions.attack, name)
    }
  }
})
