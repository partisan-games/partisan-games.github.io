import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { Box3, BoxGeometry, Group, ImageBitmapLoader, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Raycaster, TextureLoader, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { armiesOf, layMarkings, wearMarkings, wearOwnMarkings } from '/core3d/markings.js'
import { choose, takeOffAccessory } from '/core3d/actor/characters/accessories.js'
import { fileOfFigure, markingsOf } from '/catalog/markingAddOns.js'
import { assets } from '/config.js'
import places from '/data/markings.json' with { type: 'json' }

const do17 = 'aircraft/dornier-do-17-lowpoly/model.glb'
const blitz = 'vehicle/truck/opel-blitz/model.glb'
const pictures = t => t.mock.method(TextureLoader.prototype, 'load', url => Object.assign(new (class { })(), { url }))

/** A thin plate under each place of `army` on `file`, in a model of no other parts. */
function plated(file, army) {
  const model = new Group()
  for (const { at, normal, width } of places[file][army]) {
    const plate = new Mesh(new BoxGeometry(width * 3, width * 3, width / 10), new MeshStandardMaterial())
    plate.position.fromArray(at)
    plate.lookAt(new Vector3(...at).add(new Vector3(...normal)))
    model.add(plate)
  }
  return model
}

test('He 111 fuselage cross spans the upper and lower material meshes as one complete marking', t => {
  pictures(t)
  const file = 'aircraft/heinkel-he-111-b/model.glb'
  const place = places[file].wehrmacht[0]
  assert.equal(place.acrossMaterials, true)
  const root = new Group(), body = new Group()
  const z = new Vector3(...place.normal).normalize()
  const y = new Vector3(...place.up).projectOnPlane(z).normalize()
  const x = new Vector3().crossVectors(y, z)
  body.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
  body.position.fromArray(place.at)
  for (const side of [-1, 1]) {
    const half = new Mesh(new PlaneGeometry(place.width, place.height / 2), new MeshStandardMaterial())
    half.position.y = side * place.height / 4
    body.add(half)
  }
  root.add(body)
  const laid = layMarkings(root, file, 'wehrmacht')
  assert.equal(laid.length, 1)
  laid[0].geometry.computeBoundingBox()
  const bounds = laid[0].geometry.boundingBox
  assert.ok(Math.abs(bounds.max.y - bounds.min.y - place.height) < .001)
  assert.ok(Math.abs(bounds.max.x - bounds.min.x - place.width) < .001)
})

test('every marking of every model has its picture', () => {
  const marks = new Set(Object.values(places).flatMap(armies => Object.values(armies).flat().map(place => place.mark)))
  for (const mark of marks) assert.ok(existsSync(new URL(`../../../assets/images/markings/${mark}.webp`, import.meta.url)), mark)
})

test('every marking of every model lies on its model, on faces that face out under it', async t => {
  pictures(t)
  t.mock.method(ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  for (const file of Object.keys(places)) {
    const bytes = await readFile(new URL(`../../../${assets.models.slice(1)}${file}`, import.meta.url))
    const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
    for (const army of armiesOf(file)) {
      // a face drawn reversed leaves its marking empty: scripts/glb-flip-under-markings.mjs turns it
      const laid = wearMarkings(scene, file, army).map(mark => mark.geometry.attributes.position.count > 0)
      assert.deepEqual(laid, places[file][army].map(() => true), `${file} ${army}`)
    }
  }
})

test('a pool vehicle drawn from a variant of its model wears the markings placed for that variant, as its file is named', async() => {
  const pool = JSON.parse(await readFile(new URL('../../../data/ww2Vehicles.json', import.meta.url), 'utf8'))
  const folder = file => file.replace(/[^/]+$/, '')
  const lost = []
  for (const { file, looks = [] } of Object.values(pool)) {
    if ([file, ...looks.map(look => look.file)].some(own => places[own])) continue
    const placed = Object.keys(places).filter(placed => folder(placed) === folder(file))
    if (!placed.length) continue
    const bytes = await readFile(new URL(`../../../${assets.models.slice(1)}${file}`, import.meta.url))
    // a variant may carry its markings in its own file, as a part of the model (Panhard 178)
    if (JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12))).nodes.some(node => node.name === 'Markings')) continue
    lost.push(...placed)
  }
  assert.deepEqual(lost, [])
})

test('Potez tail markings lie on the outward face of each side of the rudder', async t => {
  pictures(t)
  const file = 'aircraft/potez-25/model.glb'
  const stars = places[file].partisans.filter(({ mark }) => mark !== 'potez-5007')
  assert.deepEqual(stars.map(({ mark }) => mark), ['red-star', 'red-star', 'red-star'])
  const bytes = await readFile(new URL(`../../../${assets.models.slice(1)}${file}`, import.meta.url))
  const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  for (const army of ['ndh', 'partisans']) {
    const laid = wearMarkings(scene, file, army)
    scene.updateMatrixWorld(true)
    places[file][army].forEach(({ at, normal, width }, index) => {
      if (at[2] > -140) return
      const direction = new Vector3(...normal).normalize()
      const start = new Vector3(...at).addScaledVector(direction, width)
      const hits = new Raycaster(start, direction.negate()).intersectObject(scene, true)
      const surface = hits.find(({ object }) => object.name !== 'Markings')
      const badge = hits.find(({ object }) => object === laid[index])
      assert.ok(surface && badge && Math.abs(surface.distance - badge.distance) < .001, `${army} at ${at}`)
    })
  }
})

test('no marking of a tracked vehicle sits down among its tracks, under its fenders', async() => {
  for (const file of Object.keys(places)) {
    const bytes = await readFile(new URL(`../../../${assets.models.slice(1)}${file}`, import.meta.url))
    const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
    scene.updateMatrixWorld(true)
    const tracks = new Box3(), point = new Vector3()
    scene.traverse(part => {
      if (!part.isMesh) return
      const materials = [part.material].flat(), { geometry } = part, { position } = geometry.attributes
      const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count: (geometry.index ?? position).count, materialIndex: 0 }]
      for (const { start, count, materialIndex } of groups)
        if (/track|tread/i.test(materials[materialIndex]?.name ?? ''))
          for (let i = start; i < start + count; i++)
            tracks.expandByPoint(point.fromBufferAttribute(position, geometry.index ? geometry.index.getX(i) : i).applyMatrix4(part.matrixWorld))
    })
    for (const [army, marks] of Object.entries(places[file]))
      for (const { at } of marks)
        assert.ok(!tracks.containsPoint(new Vector3(...at)), `${file} ${army} at ${at}`)
  }
})

test('every vehicle of the pool wears all its own markings as it is loaded, fitted and merged', async t => {
  pictures(t)
  t.mock.method(ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { loadModel } = await import('/core3d/loaders.js')
  for (const { model } of Object.values(vehicles)) {
    const [own] = armiesOf(model.file)
    if (!own) continue
    const worn = []
    // a fitted model's merged parts stay in the model its markings are placed in (Sd.Kfz. 231)
    ;(await loadModel({ ...model })).traverse(object => object.name === 'Markings' && worn.push(object.geometry.attributes.position.count > 0))
    assert.deepEqual(worn, places[model.file][own].map(() => true), model.file)
  }
})

test('a marking lies on the part under its place, as its child, so it turns with a turret', t => {
  pictures(t)
  const model = plated(blitz, 'wehrmacht')
  const turret = new Group()
  turret.position.set(1, 2, 3)
  turret.rotation.y = 1
  const plate = model.children[0]
  model.add(turret)
  turret.attach(plate)
  const marks = layMarkings(model, blitz, 'wehrmacht')
  assert.deepEqual(marks.map(mark => mark.parent), [plate, model.children[0]])
  assert.ok(marks.every(mark => mark.userData.accessory === 'wehrmacht'))
})

test('a marking taken off, or worn anew, frees the geometry made for it, not the picture it shares', t => {
  pictures(t)
  const model = plated(blitz, 'wehrmacht')
  const freed = []
  const laid = () => layMarkings(model, blitz, 'wehrmacht').map(mark => {
    mark.geometry.addEventListener('dispose', () => freed.push(mark))
    mark.material.dispose = () => assert.fail('a shared picture freed')
    return mark
  })
  const first = laid()
  wearMarkings(model, blitz, 'wehrmacht')
  assert.deepEqual(freed, first)
  takeOffAccessory(model, 'wehrmacht')
  assert.equal(freed.length, first.length)
  const second = laid()
  takeOffAccessory(model, 'wehrmacht')
  assert.deepEqual(freed.slice(first.length), second)
})

test('a marking over a gap is not laid', t => {
  pictures(t)
  assert.deepEqual(layMarkings(new Group(), blitz, 'wehrmacht'), [])
})

test('a model wears its own army\'s markings as it is loaded, and another army\'s instead of them', t => {
  pictures(t)
  const model = plated(blitz, 'wehrmacht')
  const mesh = new Group().add(model)
  mesh.scale.setScalar(2)
  wearOwnMarkings(model, blitz)
  const worn = () => {
    const found = []
    mesh.traverse(object => object.name === 'Markings' && found.push(object.userData.accessory))
    return found
  }
  assert.deepEqual(worn(), ['wehrmacht', 'wehrmacht'])
  wearMarkings(mesh, blitz, 'partisans')
  assert.deepEqual(worn(), ['partisans', 'partisans'])
})

test('the catalogue offers the markings of each army a model can wear, one army at a time', () => {
  const accessories = markingsOf(do17)
  assert.deepEqual(accessories.map(({ id }) => id), armiesOf(do17))
  const chosen = choose(new Map(), accessories, 'luftwaffe')
  choose(chosen, accessories, 'ndh')
  assert.deepEqual([...chosen].filter(([, worn]) => worn).map(([id]) => id), ['ndh'])
  assert.equal(markingsOf('aircraft/none/model.glb'), undefined)
})

test('the catalogue offers the markings of a model held deeper in its figure, as a tank holds it', () => {
  const tank = new Group(), model = new Group()
  model.userData.file = assets.models + 'tank/hotchkiss-h35/dunkelgrau.glb'
  tank.add(new Group().add(model))
  assert.equal(fileOfFigure(tank), 'tank/hotchkiss-h35/dunkelgrau.glb')
  assert.equal(fileOfFigure(new Group()), undefined)
})

test('a truck\'s markings burn with it when it is wrecked', async t => {
  pictures(t)
  const { TruckDebris } = await import('/core3d/actor/buildings/WarDebris.js')
  const mesh = plated(blitz, 'wehrmacht')
  const marks = layMarkings(mesh, blitz, 'wehrmacht')
  assert.equal(marks.length, 2)
  const truck = Object.assign(Object.create(TruckDebris.prototype), { mesh, states: ['idle', 'dead', 'wreck'], state: 'idle' })
  truck.setState('wreck')
  assert.ok(marks.every(mark => !mark.visible))
})

test('a model loaded, set on the ground at its middle, wears its own markings where its file has them', async t => {
  pictures(t)
  t.mock.method(ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { warDebris } = await import('/core3d/actor/buildings/WarDebris.js')
  await requestModels([warDebris.truck.model])
  const worn = []
  loadedModel(warDebris.truck.model).traverse(object => object.name === 'Markings' && worn.push(object.userData.accessory))
  assert.deepEqual(worn, ['wehrmacht', 'wehrmacht'])
})
