import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Group, Mesh, MeshLambertMaterial, Texture } from 'three'
import { lookBook, figureOf } from '/core3d/actor/looks/lookBook.js'
import { models, workerCovered, workerSlots } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { model as workerModel } from '/core3d/actor/derived/ww2/Worker.js'
import { danica, mira } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'

const covered = ['shirt', 'trousers', 'face', 'cap']

test('the worker loads none of his own shirt, trousers, face and cap pictures, as every look of his covers them, chosen or not', () => {
  const [fighterModel] = models
  assert.deepEqual(workerModel.missingPictures, fighterModel.missingPictures, 'both bodies of his file read it once')
  for (const slot of covered)
    assert.ok(workerCovered.some(file => workerSlots[slot].includes(file.replace('.webp', ''))), `${slot} not loaded`)
  const entry = lookBook.worker
  const choices = [{}, ...entry.options.flatMap(option => (option.choices ?? []).map(choice => ({ [option.id]: choice.id })))]
  for (const look of entry.looks) for (const chosen of choices) {
    const own = Object.assign(new Texture(), { name: 'own' })
    const material = slot => Object.assign(new MeshLambertMaterial({ map: own }), { name: workerSlots[slot] })
    // his cap is a part of its own, as in his file
    const mesh = new Group().add(new Mesh(new BoxGeometry(), [material('shirt'), material('trousers'), material('face')]),
      new Mesh(new BoxGeometry(), material('cap')))
    figureOf('worker', look.id, chosen).dress(mesh, new Map())
    const shown = [...mesh.children[0].material, mesh.children[1].material]
    shown.forEach((material, i) =>
      assert.notEqual(material.map?.name, 'own', `${look.id} ${JSON.stringify(chosen)} shows his own ${covered[i]}`))
  }
})

test('the prisoners show none of the worker\'s own pictures, his cap included', async() => {
  const { prisonerLooks } = await import('/core3d/actor/derived/ww2/Prisoner.js')
  for (const look of prisonerLooks) {
    const own = Object.assign(new Texture(), { name: 'own' })
    const material = slot => Object.assign(new MeshLambertMaterial({ map: own }), { name: workerSlots[slot] })
    const mesh = new Group().add(new Mesh(new BoxGeometry(), [material('shirt'), material('trousers'), material('face')]),
      new Mesh(new BoxGeometry(), material('cap')))
    look.dress(mesh, new Map())
    const shown = [...mesh.children[0].material, mesh.children[1].material]
    shown.forEach((material, i) => assert.notEqual(material.map?.name, 'own', `${look.name} shows his own ${covered[i]}`))
  }
})

test('Mira does not load her own suit picture, as every look of hers covers both its materials', () => {
  assert.deepEqual(mira.models[0].missingPictures, ['Alyssa_Ashcroft_2.webp'])
  const suit = ['Model001_Material009__Alyssa_Ashcroft_2.png', 'Model001_Material010__Alyssa_Ashcroft_2.png']
  for (const look of lookBook.mira.looks) {
    const own = Object.assign(new Texture(), { name: 'own' })
    const materials = suit.map(name => Object.assign(new MeshLambertMaterial({ map: own }), { name }))
    const mesh = Object.assign(new Mesh(new BoxGeometry(), materials), { isSkinnedMesh: true })
    const figure = figureOf('mira', look.id)
    dressFighter(mesh, figure.outfit)
    figure.dress?.(mesh)
    mesh.material.forEach(material =>
      assert.notEqual(material.map?.name, 'own', `${look.id} shows her own ${material.name}`))
  }
})

test('Milka does not load the roughness picture her file names but gives to no material', async t => {
  const { milka } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const { readFile } = await import('node:fs/promises')
  const THREE = await import('three')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const [model] = milka.models
  assert.ok(model.missingPictures.includes('ROUGHNESS.webp'))
  const loaded = []
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => {
    loaded.push(url)
    return Object.assign(new THREE.Texture(), { name: url })
  })
  const bytes = await readFile('assets/models/character/soldier/woman-rebecca/model.fbx')
  const root = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  const shown = new Set()
  root.traverse(object => [object.material].flat().filter(Boolean)
    .forEach(material => Object.values(material).filter(value => value?.isTexture).forEach(({ name }) => shown.add(name))))
  const roughness = loaded.filter(url => /ROUGHNESS/i.test(url))
  assert.ok(roughness.length, 'her file names it')
  assert.ok(roughness.every(url => !shown.has(url)), 'no material shows it')
})

test('Danica does not load her own jacket picture, as her only look covers it', () => {
  assert.deepEqual(danica.models[0].missingPictures, ['zoey_color_cob.webp'])
  for (const look of lookBook.danica.looks) assert.ok(Object.keys(danica.looks[look.id].outfit).includes('Material__02'), look.id)
})

test('Koča loads his own face and eyes only for a look that shows them, never under his portrait', async t => {
  const { TextureLoader } = await import('three')
  const { partisanModel } = await import('/core3d/actor/derived/ww2/Partisan.js')
  assert.deepEqual(partisanModel.missingPictures, ['5.webp', '01.webp'], 'his file does not load them')
  t.mock.method(TextureLoader.prototype, 'load', url => Object.assign(new Texture(), { name: url }))
  const ownFace = /\/partisan\/(5|01)\.webp$/
  const faces = lookBook.koca.options.find(({ id }) => id === 'face').choices
  for (const look of lookBook.koca.looks) for (const face of faces) {
    const blank = Object.assign(new Texture(), { name: 'blank' })
    const materials = ['Tex_0534_0_dds', 'Tex_0532_0_dds']
      .map(name => Object.assign(new MeshLambertMaterial({ map: blank }), { name }))
    const mesh = new Group().add(new Mesh(new BoxGeometry(), materials))
    figureOf('koca', look.id, { face: face.id }).dress(mesh, new Map())
    const shown = mesh.children[0].material.map(material => material.map.name)
    assert.ok(!shown.includes('blank'), `${look.id} with ${face.id} leaves his face blank`)
    if (face.value) assert.ok(!shown.some(name => ownFace.test(name)), `${look.id} wears his own face under ${face.id}`)
  }
})

test('the SS rifleman loads none of the pictures his pixel art covers, which his other looks put on', async() => {
  const { existsSync } = await import('node:fs')
  const { models } = await import('/core3d/actor/derived/ww2/SSSoldier.js')
  const { ssRiflemanOwnPictures } = await import('/core3d/actor/derived/ww2/ssRiflemanLook.js')
  assert.deepEqual(models[0].missingPictures, ssRiflemanOwnPictures)
  for (const file of ssRiflemanOwnPictures)
    assert.ok(existsSync(`assets/models/character/soldier/nazi/${file}`), `${file} is there for the looks that show it`)
})

test('the SS gunner loads neither his own face nor eyes, which every look of his draws', async() => {
  const { gunner } = await import('/core3d/actor/derived/ww2/GermanMachineGunner.js')
  assert.deepEqual(gunner.model.missingPictures, ['3359EFA0.webp', '278A34A0.webp'])
  for (const look of lookBook.ssGunner?.looks ?? []) assert.ok(look.dressOf || look.dress, look.id)
})
