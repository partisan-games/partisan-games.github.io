import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import { bodyBox } from '/core3d/helpers.js'
import { wreckFor } from '/core/actor/sprites/wreckView.js'
import wreckArt from '/core/actor/sprites/wreckArt.js'
import { createPageElements } from '../helpers/dom.js'
import { loadImages } from '../helpers/images.js'
import { motionClip, motionFilesFromDisk } from '../helpers/motions.js'
import { dressedAs } from '/core3d/actor/looks/lookBook.js'
import ResourceScope from '/core/runtime/ResourceScope.js'
import { giveMaps, takeMaps } from '/catalog/untextured.js'
import { falls } from '/core3d/actor/characters/falls.js'

/** The first choice of each list of `story`'s looks, as the catalogue makes it before any is chosen. */
const firstChoices = story => Object.fromEntries((story.lookOptions ?? []).map(({ id, choices }) => [id, choices[0].value]))

test('the Bf 109 in the catalogue shows its states, deflects its control surfaces and fires with the game keys', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { aircraft } = await import('/catalog/stories/objects3d.js')
  const { default: GameClock } = await import('/core/runtime/GameClock.js')
  const clock = new GameClock(), cleanup = []
  const added = []
  const stage = { controllers: [], session: { clock, scope: { add: fn => cleanup.push(fn) } }, add: (...blocks) => added.push(...blocks), addBehind() {} }
  t.after(() => cleanup.reverse().forEach(fn => fn()))
  const story = aircraft.find(({ id }) => id === 'lovac-bf-109-3d')
  assert.equal(story.name, 'Messerschmitt Bf 109')
  const body = await story.create(stage, 1)
  assert.ok(['move', 'land', 'attack', 'extend', 'dead'].every(state => body.states.includes(state)))
  const controls = stage.controllers.find(controller => controller.input)
  const keys = { right: false, attack: false }
  for (const key of Object.keys(keys)) t.mock.getter(controls.input, key, () => keys[key])
  keys.right = true
  const heading = body.yaw
  controls.update()
  body.update(.2)
  // a plane with control surfaces of its own keeps still in the catalogue, the arrows only deflect them (owner)
  assert.equal(body.yaw, heading, 'the arrows leave the plane where it is')
  const aileron = added.map(block => block?.mesh).find(mesh => mesh?.getObjectByName('aileron-left')).getObjectByName('aileron-left')
  for (const controller of stage.controllers) controller.update?.(.2)
  assert.notEqual(aileron.rotation.x, 0, 'they deflect its ailerons')
  keys.attack = true
  clock.advance(.2)
  controls.update()
  assert.equal(body.shotsFired, 1, 'Space fires its guns')
})

test('the catalogue bombers switch paint on the same model and propellers', async t => {
  createPageElements()
  const loadSkin = t.mock.method(THREE.TextureLoader.prototype, 'loadAsync', async url => {
    assert.equal((await readFile('.' + url)).toString('ascii', 8, 16), 'WEBPVP8L')
    return Object.assign(new THREE.Texture(), { name: url })
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { findStory } = await import('/catalog/catalog.js')
  const { aircraft } = await import('/catalog/stories/objects3d.js')
  const { default: GameClock } = await import('/core/runtime/GameClock.js')
  const { addressByIds } = await import('../helpers/catalogAddress.js')
  const kinds = [{ id: 'letelice-3d', stories: aircraft }]
  for (const [id, first, propellerCount, material, skin, mapCount] of [
    ['bombarder-b-25-3d', 'pixel-art', 2, 'S_22-FACES', 'fuselage', 8],
  ]) {
    const { story, look } = findStory(kinds, addressByIds(kinds, 'letelice-3d/' + id))
    assert.equal(look.id, first)
    const cleanup = []
    let view
    const stage = { controllers: [], session: { clock: new GameClock(), scope: { add: fn => cleanup.push(fn) } }, addBehind() {},
      add(_body, model) {
        view = model
      } }
    t.after(() => cleanup.reverse().forEach(fn => fn()))
    const beforeMaps = loadSkin.mock.callCount()
    const body = await story.create(stage, 1, look.value)
    assert.equal(loadSkin.mock.callCount() - beforeMaps, mapCount)
    const { propellers, mesh } = view
    assert.equal(propellers.length, propellerCount)
    let hull, glass
    mesh.traverse(part => {
      if (part.material?.name === material) hull = part
      if (part.material?.name === 'TUREL-FACES') glass = part
    })
    const { geometry } = hull
    const initial = hull.material
    assert.equal(initial.map.name?.endsWith('/pixel-art/' + skin + '.webp') ?? false, look.value === true)
    stage.setLook(undefined)
    const originalHull = hull.material
    const originalGlass = glass?.material
    stage.setLook(true)
    assert.ok(hull.material.map.name.endsWith('/pixel-art/' + skin + '.webp'))
    assert.equal(hull.material.map.wrapS, originalHull.map.wrapS)
    assert.equal(hull.material.map.flipY, originalHull.map.flipY)
    assert.equal(hull.material.map.magFilter, THREE.NearestFilter)
    if (glass) {
      assert.equal(glass.material.color.getHex(), 0x6b7e78)
      assert.equal(glass.material.transparent, originalGlass.transparent)
    }
    assert.equal(hull.geometry, geometry)
    assert.equal(view.propellers, propellers)
    assert.equal(view.body, body)
    stage.setLook(undefined)
    assert.equal(hull.material, originalHull)
    assert.equal(glass?.material, originalGlass)
  }

  const { story, look } = findStory(kinds, addressByIds(kinds, 'letelice-3d/bombarder-b-24-3d/original'))
  const release = []
  let liberator
  const stage = { controllers: [], session: { clock: new GameClock(), scope: { add: fn => release.push(fn) } }, addBehind() {},
    add(_body, model) {
      liberator = model
    } }
  t.after(() => release.reverse().forEach(fn => fn()))
  const beforeMaps = loadSkin.mock.callCount()
  const body = await story.create(stage, 1, look.value)
  assert.equal(loadSkin.mock.callCount() - beforeMaps, 3)
  const { mesh, propellers } = liberator
  const wing = mesh.getObjectByProperty('name', 'Object_10')
  assert.ok(wing.isMesh)
  const { geometry, material: original } = wing
  assert.equal(original.map, null)
  stage.setLook(true)
  const shader = { ...THREE.ShaderLib.standard, uniforms: {} }
  wing.material.onBeforeCompile(shader)
  for (const name of ['Deck', 'Belly', 'Side'])
    assert.ok(shader.uniforms['liberator' + name].value.name.endsWith('/' + name.toLowerCase() + '.webp'))
  assert.match(shader.vertexShader, /liberatorProject \* vec4\(position, 1\.0\)/)
  assert.match(shader.fragmentShader, /texture2D\(liberatorDeck, plan\)/)
  const taken = new Map()
  takeMaps(mesh, taken)
  const bare = { ...THREE.ShaderLib.standard, uniforms: {} }
  wing.material.onBeforeCompile(bare)
  assert.equal(wing.material.map, null)
  assert.match(bare.fragmentShader, /#ifdef USE_MAP[\s\S]*?texture2D\(liberatorDeck, plan\)[\s\S]*?#endif/)
  assert.equal(bare.uniforms.liberatorDeck.value, shader.uniforms.liberatorDeck.value)
  giveMaps(taken)
  const restored = { ...THREE.ShaderLib.standard, uniforms: {} }
  wing.material.onBeforeCompile(restored)
  assert.equal(restored.uniforms.liberatorDeck.value, shader.uniforms.liberatorDeck.value)
  assert.equal(restored.fragmentShader, shader.fragmentShader)
  assert.equal(wing.geometry, geometry)
  assert.equal(liberator.body, body)
  assert.equal(liberator.propellers, propellers)
  assert.equal(propellers.length, 4)
  stage.setLook(undefined)
  assert.equal(wing.material, original)
})

test('the Renault and Hotchkiss use painted armor states and live tracks in the catalogue', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', (name, onLoad) => {
    const texture = Object.assign(new THREE.Texture(), { name })
    if (onLoad) queueMicrotask(() => onLoad(texture))
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  for (const Loader of [GLTFLoader, FBXLoader]) t.mock.method(Loader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    return Loader === GLTFLoader ? new Loader().parseAsync(buffer, '') : new Loader().parse(buffer, '')
  })
  const { vehicles } = await import('/catalog/stories/characters3d.js')
  for (const story of vehicles) {
    const added = []
    const scene = new THREE.Scene()
    const scope = new ResourceScope()
    t.after(() => scope.dispose())
    const stage = {
      session: { scope },
      controllers: [],
      add(...args) {
        added.push(...args)
        scene.add(args[1].mesh)
      },
    }
    const body = await story.create(stage)
    const [, view] = added
    t.after(() => view.end())
    const hotchkiss = story.id === 'hotchkiss-h35-3d'
    if (hotchkiss) {
      const turret = view.mesh.getObjectByName('turret')
      const gun = turret.getObjectByName('gun')
      const muzzle = gun.getObjectByName('muzzle')
      assert.equal(gun.parent, turret)
      assert.equal(muzzle.parent, gun)
      assert.ok(!body.acts.includes('Spusti cev') && !body.acts.includes('Podigni cev'))
      assert.ok(!body.acts.includes('Poravnaj cev'))
      const tip = () => turret.worldToLocal(muzzle.getWorldPosition(new THREE.Vector3()))
      const atRest = tip()
      assert.ok(atRest.distanceTo(new THREE.Vector3(-.155, .367, 1.3664)) < 1e-5)
      const restingTurret = turret.quaternion.clone()
      const hold = (code, dt) => {
        document.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }))
        try {
          stage.controllers[0].update(dt)
        } finally {
          document.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }))
        }
      }
      hold('ArrowDown', .1)
      assert.ok(gun.rotation.x > 0 && gun.rotation.x < Math.PI / 30)
      hold('ArrowDown', .2)
      assert.ok(Math.abs(tip().y - (atRest.y - Math.sin(.06) * .8164)) < 1e-5)
      assert.equal(body.steering.ahead, 0, 'aiming does not drive the hull')
      assert.equal(body.steering.turn, 0, 'aiming does not steer the hull')
      assert.ok(turret.quaternion.equals(restingTurret))
      const front = turret.localToWorld(new THREE.Vector3(-.155, .47, 2))
      const inside = turret.localToWorld(new THREE.Vector3(-.155, .47, .4))
      const ray = new THREE.Raycaster(front, inside.sub(front).normalize())
      const [cover] = ray.intersectObject(turret, false)
      assert.ok(cover && turret.worldToLocal(cover.point).z > .48, 'fixed armor covers the opening behind the lowered mantlet')
      body.act('attack')
      body.update(.45)
      view.update(0, 0)
      assert.ok(view.muzzleFlash.mesh.visible, 'the shot flashes')
      assert.ok(view.muzzleFlash.mesh.position.distanceTo(muzzle.getWorldPosition(new THREE.Vector3())) < 1e-5)
      body.update(.4)
      view.update(0, 0)
      const [lower, upper] = gun.userData.elevation.map(THREE.MathUtils.degToRad)
      hold('ArrowUp', 4)
      assert.ok(Math.abs(tip().y - (atRest.y + Math.sin(upper) * .8164)) < 1e-5)
      assert.ok(turret.quaternion.equals(restingTurret))
      hold('ArrowDown', 4)
      assert.ok(Math.abs(tip().y - (atRest.y + Math.sin(lower) * .8164)) < 1e-5)
    }
    const part = view.mesh.getObjectByName(hotchkiss ? 'track-left' : 'GUN_FT17P_LP')
    const material = hotchkiss ? part.material : part.material[0]
    const track = hotchkiss ? part.material.map : part.material[1].map
    const shader = { ...THREE.ShaderLib.standard, uniforms: {} }
    material.onBeforeCompile(shader)
    assert.match(shader.fragmentShader, /texture2D\(armorWreck/)
    for (const key of ['armorHits', 'armorWreck'])
      assert.equal((await readFile('.' + shader.uniforms[key].value.name)).toString('ascii', 8, 16), 'WEBPVP8L')
    if (!hotchkiss) {
      assert.match(material.map.name, /renault-ft-base\.webp$/)
      const plates = shader.uniforms.armorPlates.value
      assert.match(plates.name, /renault-ft-plates\.webp$/)
      assert.equal(plates.magFilter, THREE.NearestFilter)
      // taken off with its picture, as the catalog's bare look does
      assert.match(shader.fragmentShader, /#ifdef USE_MAP\s+vec3 direction = normalize\(vArmorDirection\);[^#]*armorPlate\([^#]*#endif/)
      assert.equal((await readFile('.' + plates.name)).toString('ascii', 8, 16), 'WEBPVP8L')
      const beltShader = { ...THREE.ShaderLib.standard, uniforms: {} }
      part.material[1].onBeforeCompile(beltShader)
      assert.equal(beltShader.uniforms.armorPlates, undefined)
      assert.notEqual(material.customProgramCacheKey(), part.material[1].customProgramCacheKey())
      // seen without its pictures: a green hull, steel treads, and wheels and suspension a shade lighter, which keep the
      // plates drawn over them with the pictures
      const [hull, belt, , runningGear] = part.material
      assert.ok(hull.userData.bare[1] > hull.userData.bare[0] && hull.userData.bare[1] > hull.userData.bare[2])
      assert.ok(runningGear.userData.bare.every((c, i) => c > belt.userData.bare[i]))
      const gearShader = { ...THREE.ShaderLib.standard, uniforms: {} }
      runningGear.onBeforeCompile(gearShader)
      assert.equal(gearShader.uniforms.armorPlates.value, plates)
      assert.ok(part.geometry.groups.find(({ materialIndex }) => materialIndex === 3).count > 0)
    } else assert.equal(shader.uniforms.armorPlates, undefined)
    const { armorCondition } = shader.uniforms
    assert.equal(armorCondition.value, 0)
    assert.ok(body.states.includes('wreck'))
    body.setState('move')
    stage.controllers[0].update(.07)
    body.update(.07)
    view.update(.07, .07)
    assert.notEqual(track.offset.x, 0)
    body.takeHit(body.health.maximum * .1)
    view.update(0, .07)
    assert.equal(armorCondition.value, 1)
    assert.equal(view.wreckFlames, undefined)
    if (hotchkiss) {
      body.setState('wreck')
      view.update(0, .07)
      assert.equal(body.dead, true)
      assert.equal(body.state, 'wreck')
      assert.equal(armorCondition.value, 2)
      assert.equal(view.wreckFlames, undefined)
    }
    body.setState('dead')
    const position = track.offset.x
    const hullSide = part.geometry.attributes.position.array.slice()
    const turret = view.mesh.getObjectByName('turret')
    const turretRotation = turret?.quaternion.clone()
    body.update(1)
    view.update(1, 1.07)
    assert.equal(armorCondition.value, 2)
    assert.equal(track.offset.x, position)
    assert.equal(view.wreckMaterials, undefined)
    assert.equal(view.mesh.rotation.x, 0)
    assert.equal(view.mesh.rotation.z, 0)
    assert.ok(Math.abs(new THREE.Box3().setFromObject(view.mesh, true).min.y - body.feet) < 1e-6)
    const { fire: wreckFire, smoke: wreckSmoke } = view.wreckFlames
    assert.equal(wreckFire.mesh.parent, scene)
    assert.equal(wreckSmoke.mesh.parent, scene)
    assert.ok(wreckSmoke.mesh.position.y > wreckFire.mesh.position.y)
    const engine = view.mesh.worldToLocal(wreckFire.mesh.position.clone())
    assert.ok(engine.z > 0, 'flames come from the rear engine deck')
    const plume = wreckSmoke.mesh.geometry.attributes.position.array.slice()
    view.update(.1, 1.17)
    assert.equal(view.wreckFlames.smoke, wreckSmoke, 'the plume persists while the wreck is held')
    assert.notDeepEqual(wreckSmoke.mesh.geometry.attributes.position.array, plume)
    assert.deepEqual(part.geometry.attributes.position.array, hullSide)
    if (turret) assert.ok(turret.quaternion.equals(turretRotation))
    body.setState('wreck')
    view.update(.1, 1.27)
    assert.equal(body.state, 'wreck')
    assert.equal(armorCondition.value, 2)
    assert.equal(view.wreckFlames, undefined)
    assert.equal(wreckFire.mesh.parent, null)
    assert.equal(wreckSmoke.mesh.parent, null)
    body.setState('dead')
    view.update(.1, 1.37)
    assert.equal(view.wreckFlames.fire.mesh.parent, scene)
    view.end()
    assert.equal(wreckFire.mesh.parent, null)
    assert.equal(wreckSmoke.mesh.parent, null)
  }
})

test('the catalogue trucks roll on their axles, keep painted wrecks and use dark army truck glass', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', (name, onLoad) => {
    const texture = Object.assign(new THREE.Texture(), { name })
    if (onLoad) queueMicrotask(() => onLoad(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { props } = await import('/catalog/stories/props3d.js')
  const { default: WarDebris } = await import('/core3d/actor/buildings/WarDebris.js')
  for (const [id, folder, front] of [['truck', 'opel-blitz', -1], ['henschel-33', 'henschel-33', 1]]) {
    const scene = new THREE.Scene()
    const story = props.find(({ id: key }) => key === 'rat-' + id)
    const truck = await story.create({ add: block => scene.add(block.mesh) })
    assert.deepEqual(truck.states, ['idle', 'move', 'dead', 'wreck'])
    const rotation = truck.mesh.quaternion.clone()
    const part = truck.mesh.getObjectByProperty('isMesh', true)
    const shader = { ...THREE.ShaderLib.phong, uniforms: {} }
    const material = Array.isArray(part.material) ? part.material[0] : part.material
    material.onBeforeCompile(shader)
    const { armorCondition, armorWreck } = shader.uniforms
    assert.ok(armorWreck.value.name.endsWith('/' + folder + '/wreck.webp'))
    assert.equal((await readFile('.' + armorWreck.value.name)).toString('ascii', 8, 16), 'WEBPVP8L')
    const windows = truck.mesh.getObjectByName('ArmyTruck_Window_ArmyTruck_Glass_0')
    if (id === 'henschel-33') {
      assert.equal(windows.material.transparent, true)
      assert.ok(windows.material.opacity < 1)
      assert.notEqual(windows.material.color.getHex(), 0xffffff)
      assert.ok(truck.mesh.getObjectByName('Truck_ArmyTruck_main_0').material.map)
    }
    truck.update(.1, .1)
    assert.equal(armorCondition.value, 0)
    assert.equal(truck.wreckFlames, undefined)
    const wheels = []
    truck.mesh.traverse(wheel => {
      // the Opel Blitz has wheels of its own (`wheel-*`), the Henschel the Army Truck's, sharing the chassis origin
      if (!/^(Wheel_|wheel-)/.test(wheel.name)) return
      const box = new THREE.Box3().setFromObject(wheel, true)
      const center = box.getCenter(new THREE.Vector3())
      wheels.push({
        wheel, center, axle: wheel.worldToLocal(center.clone()), radius: (box.max.y - box.min.y) / 2,
        rest: wheel.getWorldQuaternion(new THREE.Quaternion()),
      })
    })
    assert.equal(wheels.length, id === 'truck' ? 4 : 6)
    truck.setState('move')
    truck.update(.2, .3)
    const distance = truck.mesh.position.z
    assert.equal(Math.sign(distance), front)
    for (const { wheel, center, axle, radius, rest } of wheels) {
      const expected = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), distance / radius)
        .multiply(rest)
      assert.ok(wheel.getWorldQuaternion(new THREE.Quaternion()).angleTo(expected) < 1e-6, wheel.name)
      assert.ok(wheel.localToWorld(axle).distanceTo(center.clone().add(new THREE.Vector3(0, 0, distance))) < 1e-6, wheel.name)
    }
    truck.setState('idle')
    const stopped = wheels[0].wheel.quaternion.clone()
    truck.update(.2, .5)
    assert.equal(truck.mesh.position.z, distance)
    assert.ok(wheels[0].wheel.quaternion.equals(stopped))
    truck.setState('move')
    truck.setState('wreck')
    truck.setState('move')
    truck.update(.1, .6)
    assert.equal(truck.mesh.position.z, distance)
    assert.ok(wheels[0].wheel.quaternion.equals(stopped))
    assert.equal(armorCondition.value, 2)
    assert.ok(truck.mesh.quaternion.equals(rotation))
    if (windows) {
      assert.equal(windows.visible, false)
      assert.equal(new WarDebris(id).mesh.getObjectByName(windows.name).visible, true)
    }
    assert.equal(truck.state, 'wreck')
    assert.equal(truck.wreckFlames, undefined)
    truck.setState('dead')
    truck.update(.1, .7)
    const { fire, smoke } = truck.wreckFlames
    assert.equal(fire.mesh.parent, scene)
    assert.equal(smoke.mesh.parent, scene)
    assert.equal(Math.sign(fire.mesh.position.z), front)
    assert.ok(smoke.mesh.position.y > fire.mesh.position.y)
    truck.setState('wreck')
    assert.equal(armorCondition.value, 2)
    assert.equal(truck.wreckFlames, undefined)
    truck.end()
    assert.equal(fire.mesh.parent, null)
    assert.equal(smoke.mesh.parent, null)
  }
})

test('Sutjeska dresses the existing catalogue mesh and keeps the original animation skeleton', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  const { default: dressSutjeska } = await import('/core3d/actor/derived/ww2/sutjeskaLook.js')
  const load = async name => {
    const bytes = await readFile(`assets/models/character/soldier/${name}.fbx`)
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  }
  const original = await load('partisan/model')
  const candidate = clone(original)
  const source = original.getObjectByProperty('isSkinnedMesh', true)
  const dressed = candidate.getObjectByProperty('isSkinnedMesh', true)
  const rig = dressed.skeleton
  assert.equal(dressed.geometry, source.geometry)
  dressSutjeska(candidate)
  assert.notEqual(dressed.geometry, source.geometry)
  assert.notEqual(dressed.material, source.material)
  assert.notDeepEqual(dressed.geometry.attributes.position.array, source.geometry.attributes.position.array)
  assert.deepEqual(dressed.geometry.attributes.skinWeight.array, source.geometry.attributes.skinWeight.array)
  assert.deepEqual(dressed.geometry.attributes.skinIndex.array, source.geometry.attributes.skinIndex.array)
  assert.equal(dressed.geometry.attributes.position.count, source.geometry.attributes.position.count)
  assert.equal(dressed.skeleton, rig)
  assert.equal(dressed.children.length, source.children.length)
  const material = dressed.material.find(({ name }) => name === '_1___Default')
  const originalMaterial = source.material.find(({ name }) => name === material.name)
  const shader = { ...THREE.ShaderLib.phong, uniforms: {} }
  const originalShader = { ...shader }
  material.onBeforeCompile(shader)
  originalMaterial.onBeforeCompile(originalShader)
  assert.match(shader.uniforms.sutjeskaTrousers.value.name, /\/partisan-wool-uniform\.webp$/)
  assert.match(shader.fragmentShader, /if \(trousers\) sampledDiffuseColor\.rgb = wool/)
  assert.match(shader.fragmentShader, /diffuseColor\.rgb = mix\(diffuseColor\.rgb, red, opacity\)/)
  assert.doesNotMatch(originalShader.fragmentShader, /vUniformPosition/)
  const eyeShader = { ...THREE.ShaderLib.phong }
  dressed.material.find(({ name }) => name === 'Tex_0532_0_dds').onBeforeCompile(eyeShader)
  assert.match(eyeShader.fragmentShader, /float iris = smoothstep/)
  assert.match(eyeShader.fragmentShader, /vec3 brown =/)
  const hairShader = { ...THREE.ShaderLib.phong }
  dressed.material.find(({ name }) => name === 'Tex_0534_0_dds').onBeforeCompile(hairShader)
  assert.match(hairShader.fragmentShader, /mix\(hairColor, skin, trim\)/)
  const { position, color } = dressed.geometry.attributes
  const originalPosition = source.geometry.attributes.position
  let faceVertex
  let noseReceded = false
  for (let i = 0; i < position.count; i++) {
    const y = originalPosition.getY(i)
    const changed = position.getX(i) !== originalPosition.getX(i) || position.getY(i) !== y ||
      position.getZ(i) !== originalPosition.getZ(i)
    if (changed) {
      assert.ok(y > 2.205 && y < 2.38)
      faceVertex = i
    }
    if (y < 2.205) assert.deepEqual([color.getX(i), color.getY(i), color.getZ(i)], [1, 1, 1])
    if (y > 2.270 && y < 2.311 && Math.abs(originalPosition.getX(i)) < .022 && originalPosition.getZ(i) > .17) {
      assert.ok(position.getZ(i) <= originalPosition.getZ(i))
      if (originalPosition.getZ(i) - position.getZ(i) > .006) noseReceded = true
    }
  }
  assert.notEqual(faceVertex, undefined)
  assert.ok(noseReceded)

  for (const name of ['Rifle Idle', 'Rifle Walk', 'Firing Rifle', 'Dying']) {
    const clip = await motionClip(name)
    const mixer = new THREE.AnimationMixer(candidate)
    mixer.clipAction(clip).play()
    mixer.update(0)
    candidate.updateMatrixWorld(true)
    const before = dressed.getVertexPosition(faceVertex, new THREE.Vector3())
    mixer.update(clip.duration * .75)
    candidate.updateMatrixWorld(true)
    const after = dressed.getVertexPosition(faceVertex, new THREE.Vector3())
    assert.ok(before.distanceTo(after) > .001, name)
    mixer.stopAllAction()
  }
})

test('switching Koča variants keeps him in the same scene and pose', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const { findStory } = await import('/catalog/catalog.js')
  const { addressByIds } = await import('../helpers/catalogAddress.js')
  const story = ww2.find(({ id }) => id === 'partizan-3d')
  const basic = story.looks.find(({ id }) => id === 'strelac')
  const pixelArt = story.looks.find(({ id }) => id === 'pixel-art')
  const portrait1943 = story.lookOptions.find(({ id }) => id === 'face').choices.find(({ id }) => id === 'portret-1943')
  const kind = { id: 'drugi-svetski-rat-3d', stories: [story] }
  const address = addressByIds([kind], `${kind.id}/${story.id}`)
  assert.equal(findStory([kind], address).look, pixelArt)
  const objects = []
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, session: { scope: { add() {} } } }
  const body = await story.create(stage, 1, findStory([kind], address).look.value)
  // his grenades are on the stage before him
  const view = objects.find(object => object.body === body)
  const skin = view.mesh.getObjectByProperty('isSkinnedMesh', true)
  assert.match(skin.material.find(({ name }) => name === '_1___Default').map.name, /\/sutjeska-pixel-art\/uniform\.webp$/)
  const originalGeometry = skin.geometry
  const weapon = view.anim.twoHandedWeapon
  view.mesh.position.set(2, 0, 1)
  view.actions.idle.time = .18
  const before = [...objects]

  stage.setLook(basic.value)
  assert.equal(view.anim.twoHandedWeapon, weapon)
  const basicShader = { ...THREE.ShaderLib.phong, uniforms: {} }
  skin.material.find(({ name }) => name === '_1___Default').onBeforeCompile(basicShader)
  assert.match(basicShader.fragmentShader, /diffuseColor\.rgb = mix\(diffuseColor\.rgb, red, opacity\)/)
  assert.doesNotMatch(basicShader.fragmentShader, /sutjeskaTrousers/)
  assert.equal(basicShader.uniforms.partisanBadgeRadius.value, .017)

  stage.setLook(pixelArt.value)
  assert.equal(skin.geometry, originalGeometry)
  assert.equal(view.anim.twoHandedWeapon, weapon)
  for (const [name, file] of [['_1___Default', 'uniform'], ['Tex_0534_0_dds', 'face'], ['Tex_0532_0_dds', 'eyes']]) {
    const { map } = skin.material.find(material => material.name === name)
    assert.ok(map.name.endsWith(`/sutjeska-pixel-art/${file}.webp`))
    assert.equal(map.magFilter, THREE.NearestFilter)
    assert.equal(map.minFilter, THREE.NearestMipmapLinearFilter)
    const bytes = await readFile('.' + map.name)
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  }

  assert.ok(objects.includes(body))
  assert.deepEqual(objects, before)
  assert.deepEqual(view.mesh.position.toArray(), [2, 0, 1])
  assert.equal(view.actions.idle.time, .18)
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  // a game's Nikoletina, who does not salute, loads the plain model
  const { requestModels } = await import('/core3d/assets/models.js')
  await requestModels(story.block.models)
  const runtime = makeCharacter(dressedAs(story.block.description, 'koca'))
  const runtimeSkin = runtime.model.mesh.getObjectByProperty('isSkinnedMesh', true)
  const runtimeClothes = runtimeSkin.material.find(({ name }) => name === '_1___Default')
  assert.notEqual(runtimeSkin.geometry, originalGeometry)
  assert.match(runtimeClothes.map.name, /\/sutjeska-pixel-art\/uniform\.webp$/, 'a game\'s Koča wears his first look')
  assert.deepEqual(runtime.body.size, body.size)

  // his portrait of 1943 on his pixel art clothes, and on every other look he is set to
  objects.length = 0
  const portrayed = await story.create(stage, 1, pixelArt.value, undefined, { face: portrait1943.value })
  const portraitSkin = objects.find(object => object.body === portrayed).mesh.getObjectByProperty('isSkinnedMesh', true)
  const mapFor = name => portraitSkin.material.find(material => material.name === name).map
  for (const look of [pixelArt, basic]) {
    stage.setLook(look.value)
    assert.match(mapFor('Tex_0532_0_dds').name, /\/sutjeska-pixel-art\/eyes-koca-1943\.webp$/)
    assert.match(mapFor('Tex_0534_0_dds').name, /\/sutjeska-pixel-art\/face-koca-1943\.webp$/)
  }
  assert.doesNotMatch(mapFor('_1___Default')?.name ?? '', /sutjeska-pixel-art\/uniform/, 'the face alone, not his pixel art clothes')
  assert.equal((await readFile('.' + mapFor('Tex_0534_0_dds').name)).toString('ascii', 8, 16), 'WEBPVP8L')
})

test('the worker uses his rifle model with the pixel-art maps in the existing UV slots', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  const { description } = await import('/core3d/actor/derived/ww2/ResistanceFighter.js')
  const story = ww2.find(({ id }) => id === 'radnik-3d')
  const look = story.looks.find(({ id }) => id === 'plava')
  assert.equal(story.weapons[0].id, 'kar98k')
  const objects = []
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, session: { scope: { add() {} } } }
  const body = await story.create(stage, 1, look.value, story.weapons[0].value, firstChoices(story))
  const [, view] = objects
  // the catalogue's soldier also salutes, so his model is the saluting one
  const { saluting } = await import('/core3d/actor/characters/salute.js')
  const original = makeCharacter(saluting(description))
  const maps = new Set()
  view.mesh.traverse(part => {
    if (!part.isMesh) return
    if (part.isSkinnedMesh) {
      // the points of his model, his cap, an accessory, worn on his head apart from them
      const source = original.model.mesh.getObjectByName(part.name)
      assert.equal(part.geometry.getAttribute('position'), source.geometry.getAttribute('position'))
      assert.equal(part.skeleton.bones.length, source.skeleton.bones.length)
    }
    for (const { map } of [].concat(part.material))
      if (/\/(crni-pixel-art|worker-cap-star)\//.test(map?.name)) maps.add(map)
  })
  assert.equal(maps.size, 5)
  assert.ok([...maps].some(map => map.name.endsWith('/worker-cap-star/pixel-art.webp')))
  for (const map of maps) {
    assert.equal(map.magFilter, THREE.NearestFilter)
    assert.equal((await readFile('.' + map.name)).toString('ascii', 8, 12), 'WEBP')
  }
  assert.deepEqual(body.size, original.body.size)
  assert.ok(view.actions.walk && view.actions.attack && view.anim.twoHandedWeapon.parent)
})

test('the worker with Brka\'s face wears his moustache, and his pixel-art face in pixel-art clothes, on the same model', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const worker = ww2.find(({ id }) => id === 'radnik-3d')
  const original = worker.looks.find(({ id }) => id === 'vuna')
  const pixelArt = worker.looks.find(({ id }) => id === 'smedja')
  const brka = worker.lookOptions.find(({ id }) => id === 'face').choices.find(({ id }) => id === 'brka')
  // each look is the worker made anew in it, with Brka's face and the rifle chosen apart
  const made = async look => {
    const objects = []
    const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, session: { scope: { add() {} } } }
    await worker.create(stage, 1, look.value, worker.weapons[0].value, { ...firstChoices(worker), face: brka.value })
    const [, view] = objects
    return view.mesh.getObjectsByProperty('isSkinnedMesh', true).find(part => part.material.name === 'mat_12-27374460.jpg')
  }
  const face = await made(original), pixel = await made(pixelArt)
  assert.notEqual(pixel.material, face.material)
  assert.ok(face.material.map.name.endsWith('/partisan-moustache.jpg'))
  assert.ok(pixel.material.map.name.endsWith('/brka-pixel-art/face.webp'))
  assert.equal((await readFile('.' + pixel.material.map.name)).toString('ascii', 8, 12), 'WEBP')
  assert.equal(pixel.material.map.magFilter, THREE.NearestFilter)
  assert.equal(pixel.geometry.attributes.position.count, face.geometry.attributes.position.count)
})

test('Sava opens in his SMB pixel art with pockets and switches looks on the same mesh', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const savo = ww2.find(({ id }) => id === 'partizan-jednostavan-model-3d')
  const olive = savo.looks.find(look => look.id === 'maslinasta')
  const brown = savo.looks.find(look => look.id === 'smedji')
  assert.equal(savo.looks[0].id, 'smb-dzepovi', 'the default look')
  assert.ok(!savo.looks.some(look => ['original', 'zimski', 'maslinasti'].includes(look.id)),
    'without his own clothes, nor the dark olive and olive blouses (owner, 2026-12-03)')
  const { variants } = await import('/core3d/actor/derived/ww2/partisanLooks.js')
  const objects = []
  // its views, as a stage's children
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, children: objects, session: { scope: { add() {} } } }
  await savo.create(stage, 1)
  const [, view] = objects
  const parts = view.mesh.getObjectsByProperty('isSkinnedMesh', true)
  assert.ok(parts.some(part => part.name === 'brkovi'))
  const smb = () => parts.find(part => part.name === 'Partisan').material.find(item => item.name === 'army.green').map.name
  assert.match(smb(), /\/uniform-smb-pockets\.webp$/)
  const before = parts.map(({ geometry, skeleton }) => ({ geometry, skeleton }))
  // his blouse as his model has it, before the reshaping of his pixel art; the catalogue's soldier salutes, so it is the
  // saluting model's
  const { loadedModel } = await import('/core3d/assets/models.js')
  const { saluting } = await import('/core3d/actor/characters/salute.js')
  const bare = clone(loadedModel(saluting(savo.block.description).model))
  optimizeGeometry(bare)
  const originalGeometry = bare.getObjectByName('Partisan').geometry
  const { actions } = view
  const rifle = view.anim.twoHandedWeapon
  stage.setLook(olive.value)
  const maps = new Set()
  for (const [i, part] of parts.entries()) {
    if (part.name === 'Partisan') {
      assert.notEqual(part.geometry, originalGeometry)
      assert.equal(part.geometry.index.count, originalGeometry.index.count - (44 - 16) * 3)
      assert.deepEqual(part.geometry.attributes.skinWeight.array, originalGeometry.attributes.skinWeight.array)
      const cloth = part.material.findIndex(material => material.name === 'army.green')
      const group = part.geometry.groups.find(group => group.materialIndex === cloth)
      const panelStart = group.start + group.count - 16 * 3
      const { index, attributes: { position } } = part.geometry
      const attached = []
      for (let j = panelStart; j < group.start + group.count; j += 3) {
        const edge = index.getX(j)
        const point = new THREE.Vector3().fromBufferAttribute(position, edge)
        const other = new THREE.Vector3()
        const originalEdge = index.array.subarray(group.start, panelStart)
          .find(vertex => other.fromBufferAttribute(position, vertex).distanceTo(point) < .00001)
        assert.notEqual(originalEdge, undefined, 'each new edge meets the existing blouse')
        attached.push([edge, originalEdge])
      }
      view.anim.mixer.stopAllAction()
      actions.walk.play()
      view.anim.mixer.update(.25)
      view.mesh.updateMatrixWorld(true)
      for (const [edge, originalEdge] of attached) {
        const posed = vertex => part.applyBoneTransform(vertex, new THREE.Vector3().fromBufferAttribute(position, vertex))
        assert.ok(posed(edge).distanceTo(posed(originalEdge)) < .001, 'the join follows the skeleton during a step')
      }
    } else assert.equal(part.geometry, before[i].geometry)
    assert.equal(part.skeleton, before[i].skeleton)
    for (const material of [].concat(part.material)) {
      if (!material.map?.name.includes('/savo-pixel-art/')) continue
      assert.equal(material.color.getHex(), 0xffffff)
      assert.equal(material.side, THREE.DoubleSide, 'seen from both sides, where a sleeve opens in a step')
      assert.equal(material.map.magFilter, THREE.NearestFilter)
      maps.add(material.map.name)
    }
  }
  assert.deepEqual([...maps].map(path => path.split('/').pop()).sort(),
    ['face-portret-1943.webp', 'hair-and-leather.webp', 'trousers-folds.webp', 'uniform-folds-back.webp'])
  for (const path of maps) {
    const bytes = await readFile('.' + path)
    assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8L')
  }
  assert.equal(view.actions, actions)
  assert.equal(view.anim.twoHandedWeapon, rifle)
  assert.ok(rifle.parent)
  const torso = parts.find(part => part.name === 'Partisan')
  const material = name => torso.material.find(item => item.name === name)
  const shared = ['skin', 'brown', 'navy.blue'].map(name => material(name).map)
  const oliveMap = material('army.green').map
  const blouseIndices = torso.geometry.index.count
  stage.setLook(brown.value)
  assert.equal(view.anim.twoHandedWeapon, rifle, 'clothes hold no gun; the gun is chosen apart')
  assert.equal(torso.geometry.index.count, blouseIndices)
  assert.equal(material('avocado').color.getHex(), variants.smedji.outfit.avocado)
  assert.deepEqual(['skin', 'brown', 'navy.blue'].map(name => material(name).map), shared)
  const brownUniform = material('army.green').map
  assert.match(brownUniform.name, /\/savo-pixel-art\/uniform-brown-folds-back\.webp$/)
  assert.equal((await readFile('.' + brownUniform.name)).toString('ascii', 8, 16), 'WEBPVP8L')
  assert.equal(material('army.green').color.getHex(), 0xffffff)
  stage.setLook(olive.value)
  assert.equal(material('army.green').map, oliveMap)
  assert.equal(view.anim.twoHandedWeapon, rifle)
  stage.setLook(savo.looks[0].value)
  assert.match(smb(), /\/uniform-smb-pockets\.webp$/)
  assert.equal(torso.geometry.index.count, blouseIndices)

  const berthier = savo.weapons.find(weapon => weapon.id === 'berthier').value
  assert.equal(berthier.model.file, 'weapon/rifle-berthier/model.fbx')
  objects.length = 0
  await savo.create(stage, 1, brown.value, berthier)
  const [, armed] = objects
  stage.setLook(olive.value)
  assert.equal(armed.anim.grip, armed.anim.grips.get(berthier.model), 'any clothes, the chosen gun')
})

test('the SS gunner wears six pixel maps in the games as in the catalog, and the original MG animations', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const { description: gunner, models } = await import('/core3d/actor/derived/ww2/GermanMachineGunner.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  const story = ww2.find(({ id }) => id === 'nemacki-ss-mitraljezac-3d')
  assert.equal(story.looks[0].id, 'feldgrau')
  const views = []
  const cleanups = []
  const stage = { add: (body, view) => views.push(view), session: { scope: { add: cleanup => cleanups.push(cleanup) } } }
  await story.create(stage, 1, story.looks[0].value)
  const [dressed] = views
  await requestModels(models)
  const { model: inGame } = makeCharacter(dressedAs(gunner, 'ssGunner'))
  const skin = view => view.mesh.getObjectByProperty('isSkinnedMesh', true)
  const textures = new Set(skin(dressed).material.map(({ map }) => map).filter(map => map?.name.includes('/german-machine-gunner/')))
  assert.equal(textures.size, 6)
  const pictures = view => skin(view).material.map(({ map }) => map?.name)
  assert.deepEqual(pictures(inGame), pictures(dressed), 'in a game in the pictures of the catalog')
  const originalMaterials = loadedModel(gunner.model).getObjectByProperty('isSkinnedMesh', true).material
  for (const material of skin(dressed).material) {
    const base = originalMaterials.find(({ name }) => name === material.name)
    assert.equal(material.color.getHex(), base.color.getHex())
    if (textures.has(material.map)) {
      assert.equal(material.map.magFilter, THREE.NearestFilter)
      assert.equal(material.map.wrapT, base.map.wrapT)
    }
  }
  for (const map of textures)
    assert.equal((await readFile('.' + map.name)).toString('ascii', 8, 16), 'WEBPVP8L')
  assert.equal(dressed.actions.walk.getClip().name, inGame.actions.walk.getClip().name)
  assert.equal(dressed.actions.attack.getClip().name, inGame.actions.attack.getClip().name)
  assert.ok(dressed.anim.twoHandedWeapon.parent)

  views.length = 0
  const flameThrower = story.weapons.find(weapon => weapon.id === 'bacac-plamena').value
  await story.create(stage, 1, story.looks.find(look => look.id === 'maskirna').value, flameThrower)
  const [burner] = views
  assert.ok(skin(burner).material.some(({ map }) => map?.name.includes('/platanen/')), 'any clothes, any weapon')
  const { flameGun } = await import('/core3d/actor/weaponModels.js')
  assert.equal(burner.anim.grip, burner.anim.grips.get(flameGun))

  // in feldgrau he wears no party armband nor grey swastikas, and with bare hands, in clips made on a shorter figure, he
  // stands on the ground
  views.length = 0
  await story.create(stage, 1, story.looks.find(look => look.id === 'feldgrau').value, 'unarmed')
  const [bare] = views
  for (const part of ['mat_19-278A3880.jpg', 'mat_1-17B14C80.jpg']) {
    const off = skin(bare).material.findIndex(({ name }) => name === part)
    assert.ok(off >= 0 && skin(bare).geometry.groups.every(({ materialIndex }) => materialIndex !== off), part)
  }
  let lowest = Infinity
  for (let frame = 0; frame < 20; frame++) {
    bare.update(.05)
    lowest = Math.min(lowest, bodyBox(bare.mesh).min.y)
  }
  assert.ok(Math.abs(lowest) < .02, `his soles at ${lowest}`)

  // in feldgrau the Odal rune of Prinz Eugen on his right collar moves with his chest, the eagle on his left sleeve with his arm, the runes
  // and party's shield on his helmet with his head
  const badges = view => {
    const found = []
    view.mesh.traverse(part => {
      if (part.name.startsWith('insignia ')) found.push(part)
    })
    return found
  }
  const boneOf = badge => {
    const { skinIndex, skinWeight } = badge.geometry.attributes
    const votes = new Map()
    for (let vertex = 0; vertex < skinIndex.count; vertex++) {
      const strongest = [0, 1, 2, 3].reduce((best, i) => skinWeight.getComponent(vertex, i) > skinWeight.getComponent(vertex, best) ? i : best)
      const bone = badge.skeleton.bones[skinIndex.getComponent(vertex, strongest)].name
      votes.set(bone, (votes.get(bone) ?? 0) + 1)
    }
    return [...votes].sort((a, b) => b[1] - a[1])[0][0]
  }
  assert.deepEqual(badges(bare).map(badge => [badge.name.match(/insignia\/(.+)\.webp$/)[1], boneOf(badge)]),
    [['odal-collar-patch', 'mixamorigSpine2'], ['ss-sleeve-eagle', 'mixamorigLeftArm'], ['ss-helmet-runes', 'mixamorigHead'],
      ['party-shield', 'mixamorigHead']])

  // in camouflage his smock and helmet cover are of the plane tree pattern, with his feldgrau trousers
  views.length = 0
  await story.create(stage, 1, story.looks.find(look => look.id === 'maskirna').value)
  const worn = name => skin(views[0]).material.find(material => material.name === name).map.name
  assert.match(worn('mat_4-37547580.jpg'), /\/german-machine-gunner\/platanen\/tunic\.webp$/)
  assert.match(worn('mat_3-3754B440.jpg'), /\/german-machine-gunner\/feldgrau\/trousers\.webp$/)
  assert.match(worn('mat_5-278A3DA0.jpg'), /\/german-machine-gunner\/platanen\/helmet\.webp$/)
  assert.deepEqual(badges(views[0]).map(badge => [badge.name.match(/insignia\/(.+)\.webp$/)[1], boneOf(badge)]),
    [['odal-collar-patch', 'mixamorigSpine2']], 'the smock and cover had none, the collar of his tunic out over the smock')

  // the lists of his looks choose his unit and face, as the catalogue passes them on
  views.length = 0
  const [units, faces] = story.lookOptions
  await story.create(stage, 1, story.looks[0].value, undefined,
    { unit: units.choices.find(({ id }) => id === 'standardne-ss').value, face: faces.choices.find(({ id }) => id === 'prvobitno').value })
  assert.match(worn('mat_6-3359EFA0.jpg'), /\/german-heavy-pixel-art\/face\.webp$/)
  assert.equal(badges(views[0])[0].name, 'insignia insignia/ss-collar-patch.webp', 'the standard runes of no unit')
})

test('the SS officer wears the feldgrau greatcoat with the badges of his unit in the games as in the catalog', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const story = ww2.find(({ id }) => id === 'nacisticki-oficir-3d')
  const views = []
  const stage = { add: (body, view) => views.push(view), session: { scope: { add() {} } } }
  const dressed = async(look, choices) => {
    views.length = 0
    await story.create(stage, 1, story.looks.find(({ id }) => id === look).value, undefined, choices)
    const skin = views[0].mesh.getObjectByProperty('isSkinnedMesh', true)
    const badges = []
    views[0].mesh.traverse(part => part.name.startsWith('insignia ') && badges.push(part.name.match(/insignia\/(.+)\.webp$/)[1]))
    const shown = name => skin.geometry.groups.some(({ materialIndex }) => skin.material[materialIndex].name === name)
    return { coat: skin.material.find(({ name }) => name === 'mat_12-2d1357e0.jpg').map.name, badges,
      armband: shown('mat_5-27d6db40.jpg') }
  }
  const greatcoat = await dressed('feldgrau')
  assert.match(greatcoat.coat, /\/nazi-officer\/feldgrau\/coat\.webp$/)
  assert.deepEqual(greatcoat.badges, ['odal-collar-patch', 'officer-collar-patch', 'ss-sleeve-eagle'])
  assert.equal(greatcoat.armband, false, 'no party armband in the field')
  const standard = await dressed('feldgrau', { unit: story.lookOptions[0].choices.find(({ id }) => id === 'standardne-ss').value })
  assert.deepEqual(standard.badges, ['ss-collar-patch', 'officer-collar-patch', 'ss-sleeve-eagle'])
  const leather = await dressed('kozni-mantil')
  assert.doesNotMatch(leather.coat, /feldgrau/)
  assert.deepEqual(leather.badges, [])
  assert.equal(leather.armband, true)
})

test('the German rifleman wears feldgrau and the face with hair, with the badges of his unit, in the games as in the catalog, and his other face', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const story = ww2.find(({ id }) => id === 'nemacki-vojnik-3d')
  const [feldgrau, splinter, tropical] = story.looks
  assert.deepEqual(story.looks.map(({ id }) => id), ['feldgrau', 'maskirna', 'tropska'])
  const [units, faces] = story.lookOptions
  // and the model of his grenade
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const objects = []
  const cleanups = []
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, session: { scope: { add: cleanup => cleanups.push(cleanup) } } }
  const body = await story.create(stage, 1, feldgrau.value)
  // his grenades are on the stage before him
  const view = objects.find(object => object.body === body)
  const skin = view.mesh.getObjectByProperty('isSkinnedMesh', true)
  const { geometry, skeleton, material } = skin
  assert.ok(material.map.name.endsWith('/german-soldier-pixel-art/uniform-feldgrau-hair.webp'))
  assert.equal(material.map.magFilter, THREE.NearestFilter)
  assert.equal(material.map.minFilter, THREE.NearestMipmapLinearFilter)
  assert.equal((await readFile('.' + material.map.name)).toString('ascii', 8, 12), 'WEBP')
  const { description, models } = await import('/core3d/actor/derived/ww2/GermanSoldier.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  await requestModels(models)
  const { model: inGame } = makeCharacter(dressedAs(description, 'germanRifleman'))
  assert.equal(inGame.mesh.getObjectByProperty('isSkinnedMesh', true).material.map.name, material.map.name, 'in a game as in the catalog')
  // the army's eagle and collar braids, and the edelweiss of the mountain troops on his right sleeve and cap, each moving
  // with his body, arm or head
  const badges = view => {
    const found = []
    view.mesh.traverse(part => {
      if (part.name.startsWith('insignia ')) {
        const { skinIndex, skinWeight } = part.geometry.attributes
        assert.ok(skinIndex.count > 0, part.name)
        // the bone that moves its first corner most, as a corner may lean a little on others too
        const most = [0, 1, 2, 3].reduce((best, slot) => skinWeight.getComponent(0, slot) > skinWeight.getComponent(0, best) ? slot : best)
        found.push([part.name.match(/insignia\/(.+)\.webp$/)[1], part.skeleton.bones[skinIndex.getComponent(0, most)].name])
      }
    })
    return found
  }
  assert.deepEqual(badges(view).map(([name]) => name),
    ['heer-breast-eagle', 'heer-collar-litzen', 'heer-collar-litzen', 'edelweiss-sleeve', 'edelweiss-cap'])
  assert.deepEqual(badges(view).slice(3).map(([, bone]) => bone), ['mixamorigRightArm', 'mixamorigHead'])
  // the eagle and the braids on his front, the side of his face, which his model has towards its +y, not on his back:
  // ahead of the middle of his body at their height, his up being +x
  const average = (positions, take, of) => {
    let sum = 0, count = 0
    for (let i = 0; i < positions.count; i++) if (take(i)) {
      sum += of(i)
      count++
    }
    return sum / count
  }
  view.mesh.traverse(part => {
    if (!/heer-(breast-eagle|collar-litzen)/.test(part.name)) return
    const badge = part.geometry.attributes.position, body = geometry.attributes.position
    const height = average(badge, () => true, i => badge.getX(i))
    const middle = average(body, i => Math.abs(body.getX(i) - height) < .03, i => body.getY(i))
    assert.ok(average(badge, () => true, i => badge.getY(i)) > middle, part.name)
  })
  // of no unit, with his other face, on the same model
  objects.length = 0
  const standard = await story.create(stage, 1, feldgrau.value, undefined, {
    unit: units.choices.find(({ id }) => id === 'kopnena-vojska').value, face: faces.choices.find(({ id }) => id === 'novo').value })
  const other = objects.find(object => object.body === standard)
  const otherSkin = other.mesh.getObjectByProperty('isSkinnedMesh', true)
  assert.ok(otherSkin.material.map.name.endsWith('/german-soldier-pixel-art/uniform-feldgrau.webp'))
  assert.equal(otherSkin.skeleton.bones.length, skeleton.bones.length)
  assert.equal(otherSkin.geometry.attributes.position, geometry.attributes.position)
  assert.deepEqual(badges(other).map(([name]) => name), ['heer-breast-eagle', 'heer-collar-litzen', 'heer-collar-litzen'])
  // in a smock of the splinter pattern, which bore no badges, his mountain cap with its edelweiss
  objects.length = 0
  const smocked = await story.create(stage, 1, splinter.value)
  const inSmock = objects.find(object => object.body === smocked)
  assert.ok(inSmock.mesh.getObjectByProperty('isSkinnedMesh', true).material.map.name
    .endsWith('/german-soldier-pixel-art/uniform-splittertarn-hair.webp'))
  assert.deepEqual(badges(inSmock).map(([name]) => name), ['edelweiss-cap'])
  // in the army's tropical drill, its badges in their tropical colours
  objects.length = 0
  const drilled = await story.create(stage, 1, tropical.value)
  const inDrill = objects.find(object => object.body === drilled)
  assert.ok(inDrill.mesh.getObjectByProperty('isSkinnedMesh', true).material.map.name
    .endsWith('/german-soldier-pixel-art/uniform-tropical-hair.webp'))
  assert.deepEqual(badges(inDrill).map(([name]) => name), ['heer-breast-eagle-tropical', 'heer-collar-litzen-tropical',
    'heer-collar-litzen-tropical', 'edelweiss-sleeve', 'edelweiss-cap'])
  for (const cleanup of cleanups) cleanup()
})

test('the Jäger wears the army\'s eagle and collar braids and his unit\'s badge on his sleeve on feldgrau, and none on his smock', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const story = ww2.find(({ id }) => id === 'nemacki-strelac-lowpoly-3d')
  // and the model of his rifle
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const objects = []
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, session: { scope: { add() {} } } }
  const badges = async(look, unit) => {
    objects.length = 0
    const body = await story.create(stage, 1, story.looks.find(({ id }) => id === look).value, undefined,
      unit && { unit: story.lookOptions[0].choices.find(({ id }) => id === unit).value })
    const { mesh } = objects.find(object => object.body === body)
    const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
    assert.ok(skin.material.map.name.endsWith(`/german-lowpoly/${look === 'feldgrau' ? 'feldgrau' : 'splittertarn'}/uniform.webp`))
    const found = []
    mesh.traverse(part => {
      if (!part.name.startsWith('insignia ')) return
      const { skinIndex, skinWeight } = part.geometry.attributes
      const bones = new Map()
      for (let i = 0; i < skinIndex.count; i++) for (let k = 0; k < 4; k++) {
        const bone = part.skeleton.bones[skinIndex.getComponent(i, k)].name
        bones.set(bone, (bones.get(bone) ?? 0) + skinWeight.getComponent(i, k))
      }
      found.push([part.name.match(/([^/]+)\.webp$/)[1], [...bones].sort((a, b) => b[1] - a[1])[0][0]])
    })
    return found
  }
  const army = [['heer-breast-eagle', 'mixamorigSpine2'], ['heer-collar-litzen', 'mixamorigSpine2'],
    ['heer-collar-litzen', 'mixamorigSpine2']]
  assert.deepEqual(await badges('feldgrau'), [...army, ['jaeger-badge', 'mixamorigRightArm']])
  assert.deepEqual(await badges('feldgrau', 'brdske-jedinice'), [...army, ['edelweiss-sleeve', 'mixamorigRightArm']])
  assert.deepEqual(await badges('feldgrau', 'kopnena-vojska'), army)
  assert.deepEqual(await badges('maskirna'), [])
})

test('Nikoletina keeps the same cap when his looks change', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const story = ww2.find(({ id }) => id === 'sovjetski-partizan-3d')
  const [grey] = story.looks
  const pixelArt = story.looks.find(({ id }) => id === 'pixel-art')
  assert.equal(grey.id, 'siva-pixel-art', 'the default look')
  const objects = []
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, session: { scope: { add() {} } } }
  await story.create(stage, 1, grey.value)
  const [, view] = objects
  const skin = view.mesh.getObjectByProperty('isSkinnedMesh', true)
  const { skeleton, geometry: reshaped } = skin
  const gun = view.anim.twoHandedWeapon
  assert.ok(gun.parent)
  assert.match(skin.material.map.name, /\/nikoletina-grey-pixel-art\.webp$/)

  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  const { loadedModel } = await import('/core3d/assets/models.js')
  const { saluting } = await import('/core3d/actor/characters/salute.js')
  // the catalogue's soldier also salutes, so its model is the saluting one
  const { geometry } = loadedModel(saluting(story.block.description).model).getObjectByProperty('isSkinnedMesh', true)
  geometry.computeBoundingBox()
  const capDrop = geometry.boundingBox.max.x - reshaped.boundingBox.max.x
  assert.ok(capDrop > 0 && capDrop < .02)
  assert.deepEqual(reshaped.attributes.skinWeight.array, geometry.attributes.skinWeight.array)
  assert.deepEqual(reshaped.attributes.skinIndex.array, geometry.attributes.skinIndex.array)

  // a game's Nikoletina, who does not salute, loads the plain model
  const { requestModels } = await import('/core3d/assets/models.js')
  await requestModels(story.block.models)
  const runtime = makeCharacter(dressedAs(story.block.description, 'nikoletina'))
  const runtimeSkin = runtime.model.mesh.getObjectByProperty('isSkinnedMesh', true)
  assert.deepEqual(runtimeSkin.geometry.attributes.position.array, reshaped.attributes.position.array)
  assert.match(runtimeSkin.material.map.name, /\/nikoletina-grey-pixel-art\.webp$/, 'a game\'s Nikoletina wears his first look')

  view.actions.idle.time = .18
  stage.setLook(pixelArt.value)
  assert.equal(view.anim.twoHandedWeapon, gun, 'his clothes change, not his gun')
  assert.equal(view.actions.idle.time, .18)
  assert.equal(skin.skeleton, skeleton)
  for (const key of ['position', 'normal', 'uv', 'skinWeight', 'skinIndex'])
    assert.deepEqual(skin.geometry.attributes[key].array, reshaped.attributes[key].array)
  const { map } = skin.material
  assert.equal(map.magFilter, THREE.NearestFilter)
  assert.equal(map.minFilter, THREE.NearestMipmapLinearFilter)
  assert.match(map.name, /\/nikoletina-pixel-art-clean\.webp$/)
  assert.equal((await readFile('.' + map.name)).toString('ascii', 8, 12), 'WEBP')

  stage.setLook(grey.value)
  assert.equal(view.anim.twoHandedWeapon, gun)
  assert.ok(gun.parent)
  assert.equal(skin.skeleton, skeleton)
  assert.equal(skin.geometry.boundingBox.max.x, reshaped.boundingBox.max.x)
  assert.match(skin.material.map.name, /\/nikoletina-grey-pixel-art\.webp$/)
})

test('the 3D Chetnik uses the rifle animations and the reshaped cap follows the head', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', name => Object.assign(new THREE.Texture(), { name }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const story = ww2.find(({ id }) => id === 'cetnik-strelac-3d')
  const objects = []
  const cleanups = []
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, session: { scope: { add: cleanup => cleanups.push(cleanup) } } }
  const body = await story.create(stage)
  const [, view] = objects
  assert.equal(objects[0], body)
  assert.ok(view.anim.twoHandedWeapon?.parent)
  const skin = view.mesh.getObjectByProperty('name', 'Partisan')
  const source = await new FBXLoader().loadAsync('/assets/models/character/soldier/partisan-lowpoly/model.fbx')
  const original = source.getObjectByName('Partisan')
  assert.deepEqual(skin.skeleton.bones.map(bone => bone.name), original.skeleton.bones.map(bone => bone.name))
  const { position, skinIndex, skinWeight } = skin.geometry.attributes
  const felt = skin.material.findIndex(({ name }) => name === 'dark.felt.and.boots')
  const cloth = skin.geometry.groups.filter(({ materialIndex }) => materialIndex === felt)
  // the figure is drawn by material, through an index
  const corner = i => skin.geometry.index ? skin.geometry.index.getX(i) : i
  const point = i => new THREE.Vector3().fromBufferAttribute(position, corner(i))
  for (const [height, across] of [[1.141, -.013], [1.170, -.006]]) {
    const ray = new THREE.Ray(new THREE.Vector3(-.35, height, across), new THREE.Vector3(1, 0, 0))
    const covered = cloth.some(({ start, count }) => {
      for (let i = start; i < start + count; i += 3) {
        const hit = ray.intersectTriangle(point(i), point(i + 1), point(i + 2), true, new THREE.Vector3())
        if (hit && hit.x < -.2) return true
      }
      return false
    })
    assert.ok(covered, 'felt closes the opening under the cockade')
  }
  const badge = skin.material.findIndex(({ name }) => name === 'cockade')
  assert.ok(badge >= 0)
  const vertex = corner(skin.geometry.groups.find(group => group.materialIndex === badge).start)
  const head = skin.skeleton.bones.findIndex(bone => bone.name === 'mixamorigHead')
  assert.ok([0, 1, 2, 3].some(i => skinIndex.getComponent(vertex, i) === head && skinWeight.getComponent(vertex, i) > .5))

  const { mixer, actions } = view.anim
  const [base, pixel] = story.looks
  assert.deepEqual([base.id, pixel.id], ['original', 'pixel-art'])
  const originalMaterials = skin.material
  const { geometry, skeleton } = skin
  const rifle = view.anim.twoHandedWeapon
  stage.setLook(pixel.value)
  const textures = skin.material.filter(material => material.map).map(material => material.map)
  assert.deepEqual(textures.map(map => map.name.split('/').pop()).sort(),
    ['blouse.webp', 'face.webp', 'hair-beard.webp', 'lips.webp', 'trousers.webp'])
  for (const map of textures)
    assert.equal((await readFile('.' + map.name)).toString('ascii', 8, 16), 'WEBPVP8L')
  assert.equal(skin.material[badge], originalMaterials[badge])
  assert.equal(skin.material[felt], originalMaterials[felt])
  assert.equal(skin.geometry, geometry)
  assert.equal(skin.skeleton, skeleton)
  assert.equal(view.anim.twoHandedWeapon, rifle)
  stage.setLook(base.value)
  assert.equal(skin.material, originalMaterials)
  cleanups.forEach(cleanup => cleanup())
  for (const [state, names] of Object.entries({ walk: 'Rifle Walk', run: 'Rifle Run', attack: 'Firing Rifle', dead: falls.standing })) {
    const action = actions[state]
    const clip = action.getClip()
    assert.ok([names].flat().includes(clip.name), `${state}: ${clip.name}`)
    action.reset().play()
    mixer.update(0)
    view.mesh.updateMatrixWorld(true)
    const before = skin.getVertexPosition(vertex, new THREE.Vector3())
    mixer.update(.64 * clip.duration)
    view.mesh.updateMatrixWorld(true)
    assert.ok(skin.getVertexPosition(vertex, new THREE.Vector3()).distanceTo(before) > .001, name)
    mixer.stopAllAction()
  }
})

test('the second Chetnik wears a fur cap and uses hair and beard textures on the original skin', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(THREE.TextureLoader.prototype, 'load', name => Object.assign(new THREE.Texture(), { name }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const story = ww2.find(({ id }) => id === 'cetnik-subara-3d')
  const objects = []
  const stage = { add: (...items) => objects.push(...items), meshOf: block => objects.find(({ body }) => body === block)?.mesh, session: { scope: { add() {} } } }
  assert.deepEqual(story.looks.map(({ id }) => id), ['original', 'pixel-art'])
  await story.create(stage, undefined, story.looks[0].value)
  const [, view] = objects
  const head = view.mesh.getObjectByName('mixamorigHead')
  const hat = view.mesh.getObjectByName('Šubara')
  const skin = view.mesh.getObjectByProperty('isSkinnedMesh', true)
  assert.ok(skin.geometry.index.count < skin.geometry.attributes.position.count, 'the old cap is hidden')
  assert.ok(view.anim.twoHandedWeapon?.parent)
  assert.equal(hat.parent, head)
  assert.deepEqual(head.children.filter(child => child.isMesh), [hat])
  assert.equal(hat.children.filter(child => child.isMesh).length, 0)
  const hatShader = { ...THREE.ShaderLib.standard, uniforms: {} }
  hat.material.onBeforeCompile(hatShader)
  const badge = hatShader.uniforms.chetnikCockade.value
  assert.match(badge.name, /chetnik-cockade-m72\.webp$/)
  assert.equal(badge.magFilter, THREE.NearestFilter)
  assert.equal((await readFile('.' + badge.name)).toString('ascii', 8, 16), 'WEBPVP8L')
  assert.match(hatShader.fragmentShader, /if \(vCockadeFront > 0\.0 &&/)
  const shader = { ...THREE.ShaderLib.phong, uniforms: {} }
  skin.material.onBeforeCompile(shader)
  assert.match(shader.uniforms.chetnikHair.value.name, /chetnik-face\.svg$/)
  assert.equal(shader.uniforms.chetnikHairShown.value, true)
  assert.equal(shader.uniforms.chetnikFaceShown.value, false, 'his own face')
  assert.match(shader.fragmentShader, /mix\(sampledDiffuseColor\.rgb, hair\.rgb, hair\.a\)/)
  // his pixel art, another look, is his figure made anew in it
  await story.create(stage, undefined, story.looks[1].value)
  const [, , , pixelView] = objects
  const pixelSkin = pixelView.mesh.getObjectByProperty('isSkinnedMesh', true)
  const pixel = pixelSkin.material
  assert.notEqual(pixel, skin.material)
  assert.equal(pixelSkin.geometry.index.count, skin.geometry.index.count)
  assert.equal(pixelView.mesh.getObjectByName('mixamorigHead').children.filter(child => child.isMesh).length, 1)
  assert.match(pixel.map.name, /cetnik-subara-pixel-art\.webp$/)
  assert.equal(pixel.map.magFilter, THREE.NearestFilter)
  assert.equal((await readFile('.' + pixel.map.name)).toString('ascii', 8, 16), 'WEBPVP8L')
  const pixelShader = { ...THREE.ShaderLib.phong, uniforms: {} }
  pixel.onBeforeCompile(pixelShader)
  assert.equal(pixelShader.uniforms.chetnikHairShown.value, false, 'his pixel art has his hair and beard drawn in')
  view.mesh.updateMatrixWorld(true)
  const before = hat.localToWorld(new THREE.Vector3(1, .05, 0))
  view.actions.dead.reset().play()
  view.anim.mixer.update(view.actions.dead.getClip().duration * .7)
  assert.ok(hat.localToWorld(new THREE.Vector3(1, .05, 0)).distanceTo(before) > .1)

  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  const nikoletina = ww2.find(({ id }) => id === 'sovjetski-partizan-3d')
  const { model } = makeCharacter(nikoletina.block.description)
  assert.equal(model.mesh.getObjectByName('Šubara'), undefined)
  const nikoletinaSkin = model.mesh.getObjectByProperty('isSkinnedMesh', true)
  assert.equal(nikoletinaSkin.geometry.index, null)
  const nikoletinaShader = { ...THREE.ShaderLib.phong, uniforms: {} }
  nikoletinaSkin.material.onBeforeCompile(nikoletinaShader)
  assert.equal(nikoletinaShader.uniforms.chetnikFace, undefined)
})

test('a picture finds its wreck from its full address as from its path, and they share it', t => {
  loadImages(t)
  let checked = 0
  for (const [source, descriptor] of Object.entries(wreckArt)) {
    const wreck = wreckFor('/assets/images/' + source)
    assert.ok(wreck)
    assert.equal(wreck, wreckFor(source))
    assert.equal(wreck.src, '/assets/images/' + descriptor.src)
    checked++
  }
  assert.ok(checked > 10)
})

test('an FBX model of many groups keeps every triangle, material, vertex attribute and skeleton after regrouping', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const candidates = [
    ['vehicle/armored-car/lancia-1ZM/lancia.fbx', 46, 5],
  ]
  const faces = geometry => geometry.groups.flatMap(group => {
    const result = []
    for (let i = group.start; i < group.start + group.count; i += 3)
      result.push([group.materialIndex, ...[0, 1, 2].map(n => geometry.index ? geometry.index.getX(i + n) : i + n)].join(':'))
    return result
  }).sort()
  for (const [file, before, after] of candidates) {
    const bytes = await readFile('assets/models/' + file)
    const model = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
    const meshes = []
    model.traverse(part => {
      if (part.isMesh) meshes.push(part)
    })
    const original = meshes.map(mesh => ({ geometry: mesh.geometry, groups: structuredClone(mesh.geometry.groups),
      faces: faces(mesh.geometry), material: mesh.material, skeleton: mesh.skeleton }))
    const groups = () => meshes.reduce((sum, mesh) => sum + Math.max(1, mesh.geometry.groups.length), 0)
    assert.equal(groups(), before, file)
    optimizeGeometry(model)
    assert.equal(groups(), after, file)
    meshes.forEach((mesh, i) => {
      const source = original[i]
      assert.equal(mesh.skeleton, source.skeleton)
      assert.equal(mesh.material, source.material)
      assert.deepEqual(faces(mesh.geometry), source.faces, file)
      assert.deepEqual(source.geometry.groups, source.groups, 'source geometry remains reusable')
      for (const [name, attribute] of Object.entries(source.geometry.attributes))
        assert.deepEqual(mesh.geometry.attributes[name].array, attribute.array, file + ': ' + name)
    })
  }
})
