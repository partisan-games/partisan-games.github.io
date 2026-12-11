import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, TextureLoader } from 'three'
import { armiesOf, layMarkings } from '/core3d/markings.js'
import { choose } from '/core3d/actor/characters/accessories.js'
import places from '/data/markings.json' with { type: 'json' }

const do17 = 'aircraft/dornier-do-17/model.glb'

test('every marking of every model has its picture', () => {
  const marks = new Set(Object.values(places).flatMap(armies => Object.values(armies).flat().map(place => place.mark)))
  for (const mark of marks) assert.ok(existsSync(new URL(`../../assets/images/markings/${mark}.webp`, import.meta.url)), mark)
})

test('an army\'s markings lie on the parts they belong to, each army its own pictures', t => {
  t.mock.method(TextureLoader.prototype, 'load', url => Object.assign(new (class { })(), { url }))
  assert.deepEqual(armiesOf(do17), ['luftwaffe', 'ndh', 'partisans'])
  const mesh = new Group()
  const wing = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ name: 'kr20-FACES' }))
  const fin = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ name: 'Object16-FACES' }))
  mesh.add(wing, fin)
  const german = layMarkings(mesh, do17, 'luftwaffe')
  assert.deepEqual(german.map(mark => [mark.parent, mark.material.map.url.split('/').pop()]),
    [[wing, 'cross.webp'], [wing, 'cross.webp'], [fin, 'swastika.webp']])
  const croatian = layMarkings(mesh, do17, 'ndh')
  assert.ok(croatian.every(mark => mark.material.map.url.endsWith('/ndh.webp')))
  assert.deepEqual(layMarkings(mesh, 'aircraft/none/model.glb', 'ndh'), [])
})

test('the catalogue offers a plane the markings of each army it can wear, as add-ons', async() => {
  const { aircraft } = await import('/catalog/stories/objects3d.js')
  const story = aircraft.find(entry => entry.id === 'do-17-3d')
  assert.deepEqual(story.accessories.map(({ id }) => id), armiesOf(do17))
})

test('a plane wears one army\'s markings at a time: choosing another takes the first off', async() => {
  const { aircraft } = await import('/catalog/stories/objects3d.js')
  const { accessories } = aircraft.find(entry => entry.id === 'do-17-3d')
  const chosen = choose(new Map(), accessories, 'luftwaffe')
  choose(chosen, accessories, 'ndh')
  assert.deepEqual([...chosen].filter(([, worn]) => worn).map(([id]) => id), ['ndh'])
})

test('the Do 17\'s markings read upright: on its wings their tops point to the nose, elsewhere up, the same on both sides', () => {
  const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0)
  for (const marks of Object.values(places[do17])) {
    const wing = marks.filter(({ part }) => part.startsWith('kr2'))
    const rest = marks.filter(({ part }) => !part.startsWith('kr2'))
    for (const group of [wing, rest])
      for (const { up } of group) assert.ok(dot(up, group[0].up) > .8)
  }
})

test('a plane of the catalogue wears its own army\'s markings at first', async t => {
  t.mock.method(TextureLoader.prototype, 'load', url => Object.assign(new (class { })(), { url }))
  const { aircraft } = await import('/catalog/stories/objects3d.js')
  const { accessories } = aircraft.find(entry => entry.id === 'do-17-3d')
  assert.equal(accessories[0].id, 'luftwaffe')
})

test('markings go on the airframe, not on a propeller cut from it with the same material', t => {
  t.mock.method(TextureLoader.prototype, 'load', url => Object.assign(new (class { })(), { url }))
  const material = new MeshStandardMaterial({ name: 'ger_aricraft_recon_Fi156_M' })
  const airframe = new Mesh(new BoxGeometry(800, 800, 400), material)
  const propeller = new Mesh(new BoxGeometry(), material)
  const mesh = new Group().add(airframe, propeller)
  const marks = layMarkings(mesh, 'aircraft/fieseler-fi-156-storch/model.glb', 'luftwaffe')
  assert.ok(marks.length && marks.every(mark => mark.parent === airframe))
})

test('a truck\'s markings burn with it when it is wrecked', async t => {
  t.mock.method(TextureLoader.prototype, 'load', url => Object.assign(new (class { })(), { url }))
  const { TruckDebris } = await import('/core3d/actor/buildings/WarDebris.js')
  const file = 'vehicle/truck/opel-blitz/model.glb'
  const mesh = new Group()
  mesh.add(new Mesh(new BoxGeometry(), new MeshStandardMaterial({ name: 'OpelBlitzHull.001' })))
  const marks = layMarkings(mesh, file, armiesOf(file)[0])
  assert.equal(marks.length, 2)
  const truck = Object.assign(Object.create(TruckDebris.prototype), { mesh, states: ['idle', 'dead', 'wreck'], state: 'idle' })
  truck.setState('wreck')
  assert.ok(marks.every(mark => !mark.visible))
})
