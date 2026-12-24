import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from '../helpers/dom.js'

test('a pool vehicle has the health of its class, and only one with a gun fires it from its muzzle, a machine gun in bursts', async() => {
  createPageElements()
  const { vehicles, descriptionOf } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { toughness, hits } = await import('/core/gameplay/durability.js')
  const { gunSounds } = await import('/core/actor/gunSounds.js')
  for (const [id, { kind, shell, muzzle }] of Object.entries(vehicles)) {
    const { body, cannonFlash, attackSound } = descriptionOf(id)
    const cannon = Boolean(shell) && !hits[shell].bullet
    assert.equal(body.health, toughness(kind).health, id)
    assert.equal(Boolean(body.damage), Boolean(shell), id)
    assert.deepEqual(cannonFlash?.muzzle, cannon ? muzzle : undefined, id)
    if (shell && !cannon) assert.equal(attackSound, gunSounds.burst.shot, id)
    if (shell) assert.equal(body.strikeAhead, -muzzle[2], id)
  }
})

test('a pool tank stands on the ground at its real height, its gun ahead along -z', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const look = vehicles['t-34-85']
  await requestModels([look.model])
  const mesh = loadedModel(look.model), box = new THREE.Box3().setFromObject(mesh, true)
  assert.ok(Math.abs(box.max.y - box.min.y - look.model.size) < .01, 'its real height')
  assert.ok(Math.abs(box.min.y) < .01, 'on the ground')
  // what reaches farthest ahead is its barrel, high on the turret, and its flash comes from there
  const front = new THREE.Box3()
  mesh.traverse(part => {
    if (!part.isMesh) return
    const { position } = part.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      const point = new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(part.matrixWorld)
      if (point.z < box.min.z + .05) front.expandByPoint(point)
    }
  })
  assert.ok(front.min.y > .7 * look.model.size, 'nothing but the barrel reaches so far')
  assert.ok(front.distanceToPoint(new THREE.Vector3(...look.muzzle)) < .05, 'its flash at the barrel')
})

test('every pool cannon flashes at the mouth of its barrel, a small ring, not on a broad front of the hull', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(THREE.TextureLoader.prototype, 'load', (_url, onLoad) => {
    const texture = new THREE.Texture()
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  for (const Loader of [GLTFLoader, FBXLoader])
    t.mock.method(Loader.prototype, 'loadAsync', async url => {
      const bytes = await readFile('.' + url), buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
      return Loader === GLTFLoader ? new GLTFLoader().parseAsync(buffer, '') : new FBXLoader().parse(buffer, '')
    })
  const { vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const { hits } = await import('/core/gameplay/durability.js')
  for (const [id, { model, muzzle }] of Object.entries(vehicles).filter(([, { shell }]) => shell && !hits[shell].bullet)) {
    await requestModels([model])
    const mesh = loadedModel(model), mouth = new THREE.Box3()
    mesh.updateMatrixWorld(true)
    // what of the model stands in the muzzle's plane or ahead of it, around it
    mesh.traverse(part => {
      if (!part.isMesh) return
      const { position } = part.geometry.attributes
      for (let i = 0; i < position.count; i++) {
        const point = new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(part.matrixWorld)
        if (point.z < muzzle[2] + .03 && Math.abs(point.x - muzzle[0]) < .4 && Math.abs(point.y - muzzle[1]) < .2)
          mouth.expandByPoint(point)
      }
    })
    // a muzzle brake of a long gun is a quarter of a metre across; a hull is metres
    const size = mouth.getSize(new THREE.Vector3())
    assert.ok(!mouth.isEmpty() && size.x < .3 && size.y < .3, `${id} ${model.file}: ${size.x.toFixed(2)} × ${size.y.toFixed(2)} m`)
  }
})

test('no pool vehicle is painted near black: its paint, over its whole surface, is seen in light, and its baked shade only where it is', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(THREE.TextureLoader.prototype, 'load', (_url, onLoad) => {
    const texture = new THREE.Texture()
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  for (const Loader of [GLTFLoader, FBXLoader])
    t.mock.method(Loader.prototype, 'loadAsync', async url => {
      const bytes = await readFile('.' + url), buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
      return Loader === GLTFLoader ? new GLTFLoader().parseAsync(buffer, '') : new FBXLoader().parse(buffer, '')
    })
  const { models } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const dark = [], unshaded = []
  for (const model of models) {
    await requestModels([model])
    const mesh = loadedModel(model), triangle = new THREE.Triangle()
    mesh.updateMatrixWorld(true)
    let area = 0, light = 0
    mesh.traverse(part => {
      if (!part.isMesh) return
      const materials = [part.material].flat(), { index, attributes: { position } } = part.geometry
      const groups = part.geometry.groups.length ? part.geometry.groups
        : [{ start: 0, count: index?.count ?? position.count, materialIndex: 0 }]
      const corner = (point, at) => point.fromBufferAttribute(position, index ? index.getX(at) : at).applyMatrix4(part.matrixWorld)
      for (const { start, count, materialIndex } of groups) {
        const material = materials[materialIndex] ?? materials[0]
        // a part painted by the shade of its corners without one is drawn black
        if (material.vertexColors && !part.geometry.attributes.color) unshaded.push(`${model.file}: ${part.name}`)
        // a picture paints it; one that only glows of itself, over a black paint, is not lit by the scene
        if (material.map) continue
        const { l } = material.color.getHSL({}, THREE.SRGBColorSpace)
        for (let i = start; i < start + count; i += 3) {
          corner(triangle.a, i), corner(triangle.b, i + 1), corner(triangle.c, i + 2)
          const size = triangle.getArea()
          area += size
          light += size * l
        }
      }
    })
    // a model whose colours were linear, read as sRGB, came at a twentieth
    if (area && light / area < .1) dark.push(`${model.file}: ${(light / area).toFixed(3)}`)
  }
  assert.deepEqual(dark, [])
  assert.deepEqual(unshaded, [])
})

test('a tank whose wheels are pictures on squares draws them without the corners, which stuck out of its tracks', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 256, height: 256 }))
    return {}
  })
  t.mock.method(THREE.TextureLoader.prototype, 'load', (_url, onLoad) => {
    const texture = new THREE.Texture()
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const { model } = vehicles['t-34-85']
  await requestModels([model])
  const wheels = []
  loadedModel(model).traverse(part => part.isMesh && wheels.push(...[part.material].flat().filter(({ name }) => /wheel/.test(name))))
  assert.ok(wheels.length)
  assert.ok(wheels.every(({ alphaTest }) => alphaTest > 0))
})

test('every pool vehicle has the paint of an army, which the catalogue shows where its pictures are taken off', async() => {
  createPageElements()
  const { vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { paints } = await import('/core3d/actor/derived/ww2/paints.js')
  for (const [id, { paint }] of Object.entries(vehicles)) assert.ok(Object.values(paints).includes(paint), id)
})

test('a pool tank whose model pictures its belts keeps its turret apart, flashes from its turning barrel and scrolls each belt as it drives and turns', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 32 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { vehicles, descriptionOf } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const { model } = vehicles['panzer-iv']
  await requestModels([model])
  const mesh = loadedModel(model)
  const turret = mesh.getObjectByName('turret')
  assert.ok(turret?.isMesh, 'its turret a part of its own')
  // its flash comes out of the mouth of its barrel, which turns with the turret
  const muzzle = mesh.getObjectByName('muzzle'), at = new THREE.Vector3()
  mesh.updateMatrixWorld(true)
  assert.ok(muzzle.getWorldPosition(at).distanceTo(new THREE.Vector3(...vehicles['panzer-iv'].muzzle)) < .05, 'at the mouth')
  turret.rotation.y = Math.PI / 2
  mesh.updateMatrixWorld(true)
  assert.ok(Math.abs(muzzle.getWorldPosition(at).x) > 2, 'turned aside with the turret')
  turret.rotation.y = 0
  assert.equal(descriptionOf('panzer-iv').cannonFlash.muzzleNode, 'muzzle')
  const body = { x: 0, z: 0, yaw: 0, health: { current: 1, maximum: 1 } }
  const motion = descriptionOf('panzer-iv').partMotion(mesh, body)
  const offsets = () => ['track-left', 'track-right'].map(name => mesh.getObjectByName(name).material.map.offset.x)
  body.x = .5
  motion.update()
  const [left, right] = offsets()
  assert.ok(left > 0 && Math.abs(left - right) < 1e-9, 'both belts run alike straight ahead')
  body.yaw = .01
  motion.update()
  const [turnedLeft, turnedRight] = offsets()
  assert.ok(turnedRight - right > turnedLeft - left, 'the outer belt runs farther in a turn')
  motion.dispose()
})

test('a half-track rolls and steers its front wheels while its belts scroll', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 32 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { vehicles, descriptionOf } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const { model } = vehicles['sdkfz-251']
  await requestModels([model])
  const mesh = loadedModel(model)
  const body = { x: 0, z: 0, yaw: 0, health: { current: 1, maximum: 1 } }
  const motion = descriptionOf('sdkfz-251').partMotion(mesh, body)
  const wheel = mesh.getObjectByName('wheel-front-left'), steer = mesh.getObjectByName('steer-front-left')
  const belt = mesh.getObjectByName('track-left').material.map
  body.x = .5
  body.yaw = .02
  motion.update()
  assert.ok(wheel.quaternion.angleTo(new THREE.Quaternion()) > 0, 'a front wheel rolls')
  assert.ok(steer.quaternion.angleTo(new THREE.Quaternion()) > 0, 'a front wheel steers')
  assert.ok(belt.offset.x !== 0, 'a belt scrolls')
  motion.dispose()
})

test('a vehicle driven by poses alone, as a column of Ratweek, scrolls the belts of a tank and rolls the wheels of an armoured car', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 32 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { vehicleTravel } = await import('/core3d/actor/derived/vehicleTravel.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const drive = async id => {
    await requestModels([vehicles[id].model])
    const mesh = loadedModel(vehicles[id].model).clone(true)
    const pose = { x: 0, z: 0, yaw: 0 }
    const motion = vehicleTravel(mesh, () => pose)
    assert.ok(motion, `${id} has parts that move as it drives`)
    pose.x = .5
    motion.update()
    return { mesh, motion }
  }
  const tank = await drive('panzer-iii-lowpoly')
  assert.ok(tank.mesh.getObjectByName('track-left').material.map.offset.x > 0, 'a belt scrolls')
  tank.motion.dispose()
  const car = await drive('sdkfz-222')
  assert.ok(car.mesh.getObjectByName('wheel-front-left').quaternion.angleTo(new THREE.Quaternion()) > 0, 'a wheel rolls')
  car.motion.dispose()
})

test('the Sd.Kfz. 251/1 A has no slab or sliver left by the cut of its tracks: both end with its running gear, and nothing reaches out of its hull', async t => {
  createPageElements()
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const { model } = vehicles['sdkfz-251-1-a']
  await requestModels([model])
  const mesh = loadedModel(model), whole = new THREE.Box3(), tracks = new THREE.Box3(), left = new THREE.Box3(), right = new THREE.Box3()
  mesh.updateMatrixWorld(true)
  whole.setFromObject(mesh)
  mesh.traverse(part => {
    if (!part.isMesh) return
    const materials = [part.material].flat(), { geometry } = part, { position } = geometry.attributes
    const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count: (geometry.index ?? position).count, materialIndex: 0 }]
    for (const { start, count, materialIndex } of groups)
      if (materials[materialIndex]?.name === 'track')
        for (let i = start; i < start + count; i++) {
          const point = new THREE.Vector3()
            .fromBufferAttribute(position, geometry.index ? geometry.index.getX(i) : i).applyMatrix4(part.matrixWorld)
          tracks.expandByPoint(point);
          (point.x < 0 ? left : right).expandByPoint(point)
        }
  })
  assert.ok(!tracks.isEmpty())
  // its tracks end under the troop compartment, a metre short of the hull's ends
  assert.ok(whole.max.z - tracks.max.z > .5 && tracks.min.z - whole.min.z > .5,
    `tracks ${tracks.min.z.toFixed(2)}..${tracks.max.z.toFixed(2)} in a hull of ${whole.min.z.toFixed(2)}..${whole.max.z.toFixed(2)}`)
  // nothing reaches out of one side of the hull, so the model, centred on its box, has its tracks centred under it
  assert.ok(Math.abs(tracks.min.x + tracks.max.x) < .01, `tracks at ${tracks.min.x.toFixed(3)} and ${tracks.max.x.toFixed(3)}`)
  // the two tracks are alike, one as long as the other
  assert.ok(Math.abs(left.min.z - right.min.z) < .05 && Math.abs(left.max.z - right.max.z) < .05,
    `left ${left.min.z.toFixed(2)}..${left.max.z.toFixed(2)}, right ${right.min.z.toFixed(2)}..${right.max.z.toFixed(2)}`)
})

test('every vehicle is of one category of the list, and its statistics group it under the same', async() => {
  const { default: pool } = await import('/data/ww2Vehicles.json', { with: { type: 'json' } })
  const { default: categories } = await import('/data/vehicleCategories.json', { with: { type: 'json' } })
  const { default: statistics } = await import('/data/modelStatistics.json', { with: { type: 'json' } })
  for (const [id, { category }] of Object.entries(pool)) {
    assert.ok(Object.hasOwn(categories, category), `${id} is of no category of the list`)
    if (statistics[id]) assert.equal(statistics[id].group, category, `${id}: the statistics group it apart from its category`)
  }
  for (const file of ['tanks', 'armoredVehicles']) {
    const { default: { records } } = await import(`/data/theatre/${file}.json`, { with: { type: 'json' } })
    for (const { name, category, statistics: own = [] } of records) {
      assert.ok(Object.hasOwn(categories, category), `${name} in the encyclopedia is of no category of the list`)
      for (const id of [own].flat())
        if (statistics[id]) assert.equal(statistics[id].group, category, `${name}: the encyclopedia and its statistics part`)
    }
  }
  const other = new Set(['aircraft', 'ship', 'gun', 'train', undefined])
  for (const [id, { group }] of Object.entries(statistics))
    assert.ok(other.has(group) || Object.hasOwn(categories, group), `${id} is grouped under ${group}, no category of the list`)
})
