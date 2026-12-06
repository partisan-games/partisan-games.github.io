import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { bodyBox } from '/core3d/helpers.js'
import PartisanCap, { models } from '/core3d/actor/derived/ww2/PartisanCap.js'

/** The model's files load from disk, its pictures as blank ones. */
function modelFiles(t) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 64, height: 64 })
    texture.userData.url = url
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
}

test('the partisan cap on its own is only the cap of Koča, as big as on his head, standing on the ground', async t => {
  modelFiles(t)
  await requestModels(models)
  const { mesh } = new PartisanCap()
  mesh.updateMatrixWorld(true)
  const size = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3())
  const [length, height] = [Math.max(size.x, size.z), size.y]
  assert.ok(length > .2 && length < .35, `a cap about a head long, not his body: ${length} m`)
  assert.ok(height > .05 && height < .15, `a cap's height: ${height} m`)
  assert.ok(Math.abs(new THREE.Box3().setFromObject(mesh).min.y) < 1e-6, 'it stands on the ground')
})

test('Pop Vlado wears the same personal cap as the standalone prop, including after retuning and putting it back on', async t => {
  modelFiles(t)
  const { popVlado } = await import('/core3d/actor/derived/ww2/PopVlado.js')
  const { tuneWornCap } = await import('/core3d/actor/derived/ww2/PartisanCap.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  const { takeOffAccessory, wearAccessory, wornAccessory } = await import('/core3d/actor/characters/accessories.js')
  await requestModels(popVlado.models)
  const expected = '/assets/models/character/soldier/winston/pop-vlado-cap-art.webp'
  const separate = new PartisanCap('pop-vlado').mesh.getObjectByProperty('isMesh', true)
  assert.equal(separate.material.map.userData.url, expected)
  assert.equal(separate.material.map.magFilter, THREE.NearestFilter)

  const mesh = clone(loadedModel(popVlado.description.model))
  popVlado.description.dress(mesh)
  const [cap] = wornAccessory(mesh, 'kapa')
  assert.equal(cap.material.map.userData.url, expected, 'his own accessory starts with the personal texture')
  assert.equal(cap.userData.worn.seat.look, 'pop-vlado')
  const basic = tuneWornCap(cap, { look: 'osnovna' })
  assert.equal(wornAccessory(mesh, 'kapa')[0], basic, 'changing the look preserves the accessory identity')
  assert.notEqual(basic.material.map.userData.url, expected)
  const personal = tuneWornCap(basic, { look: 'pop-vlado' })
  assert.equal(personal.material.map.userData.url, expected)
  assert.equal(wornAccessory(mesh, 'kapa')[0], personal)

  takeOffAccessory(mesh, 'kapa')
  assert.equal(wornAccessory(mesh, 'kapa').length, 0)
  wearAccessory(mesh, popVlado.accessories.find(({ id }) => id === 'kapa'))
  const [putBack] = wornAccessory(mesh, 'kapa')
  assert.equal(putBack.material.map.userData.url, expected, 'putting his cap back on restores the same art')
  assert.equal(putBack.parent.name, 'mixamorigHead')
  assert.notEqual(new PartisanCap('osnovna').mesh.getObjectByProperty('isMesh', true).material.map.userData.url, expected,
    'the common cap keeps its original texture')
})

test('a game shows Pop Vlado in his pixel art, sharp and untinted, and the catalogue still has his recoloured clothes', async t => {
  modelFiles(t)
  const { pixelArtMaps, popVlado, popVladoRecoloured } = await import('/core3d/actor/derived/ww2/PopVlado.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels(popVlado.models)
  const materials = dress => {
    const mesh = clone(loadedModel(popVlado.description.model))
    dress(mesh)
    const found = new Map()
    mesh.traverse(part => {
      if (part.isMesh) for (const material of [].concat(part.material)) found.set(material.name, material)
    })
    return found
  }
  const pixelArt = materials(popVlado.description.dress)
  for (const [name, file] of Object.entries(pixelArtMaps)) {
    const material = pixelArt.get(name)
    assert.ok(material, name)
    assert.equal(material.map.userData.url, `/assets/models/character/soldier/${file}`)
    assert.equal(material.map.magFilter, THREE.NearestFilter)
    assert.equal(material.color.getHex(), 0xffffff)
  }
  const recoloured = materials(popVladoRecoloured.description.dress)
  assert.match(recoloured.get('mat_3-winston_body.jpg').map.userData.url, /maslinasta-bluza-3\.jpg$/)
})

test('a woman wears the cap on top of her head, on her head bone, so that it follows her head', async t => {
  modelFiles(t)
  const { jela } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels(jela.models)
  const mesh = clone(loadedModel(jela.description.model))
  jela.description.dress(mesh)
  mesh.updateMatrixWorld(true)
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  const headBone = skin.skeleton.bones.find(({ name }) => name === 'mixamorigHead')
  const cap = headBone.children.find(child => child.isMesh)
  const box = new THREE.Box3().setFromObject(cap)
  const height = new THREE.Box3().setFromObject(skin, true).max.y
  assert.ok(box.max.y > height && box.min.y < height, `the cap ${box.min.y}–${box.max.y} m is on her head, ${height} m tall`)
  assert.ok(Math.abs((box.min.x + box.max.x) / 2) < .03, 'in the middle of her head')
})

test('a woman wears two spoon grenades on her left hip and none on her right, on her hip bone, at her waist', async t => {
  modelFiles(t)
  const { jela } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels(jela.models)
  const mesh = clone(loadedModel(jela.description.model))
  jela.description.dress(mesh)
  mesh.updateMatrixWorld(true)
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  const hips = skin.skeleton.bones.find(({ name }) => name === 'mixamorigHips')
  const waist = hips.getWorldPosition(new THREE.Vector3()).y
  const left = skin.skeleton.bones.find(({ name }) => name === 'mixamorigLeftUpLeg').getWorldPosition(new THREE.Vector3())
  const grenades = hips.children.filter(child => child.isGroup).map(grenade => {
    const box = new THREE.Box3().setFromObject(grenade)
    return { middle: box.getCenter(new THREE.Vector3()), length: box.getSize(new THREE.Vector3()).y }
  })
  for (const { middle } of grenades) assert.ok(Math.abs(middle.y - waist) < .2, `at her waist: ${middle.y} m`)
  const onLeft = grenades.filter(({ middle }) => middle.x * left.x > 0 && Math.abs(middle.x) > Math.abs(left.x))
  const onRight = grenades.filter(({ middle }) => middle.x * left.x < 0 && Math.abs(middle.x) > Math.abs(left.x))
  assert.deepEqual(onLeft.map(({ length }) => length < .2), [true, true], 'two spoon grenades outside her left hip')
  assert.equal(onRight.length, 0, 'nothing on her right hip')
})

test('a belt grenade tried in the catalogue hangs again higher and farther round her waist, keeping its order', async t => {
  modelFiles(t)
  const { jela } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const { beltGrenadeName, tuneBeltGrenade } = await import('/core3d/actor/derived/ww2/BeltGrenade.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels(jela.models)
  const mesh = clone(loadedModel(jela.description.model))
  jela.description.dress(mesh)
  mesh.updateMatrixWorld(true)
  const first = mesh.getObjectsByProperty('name', beltGrenadeName).find(({ userData }) => userData.order === 0)
  const middle = grenade => {
    grenade.updateWorldMatrix(true, true)
    return new THREE.Box3().setFromObject(grenade).getCenter(new THREE.Vector3())
  }
  const before = middle(first)
  const tuned = tuneBeltGrenade(first, { around: Math.PI / 2, above: .05 })
  const after = middle(tuned)
  assert.equal(first.parent, null, 'the grenade is hung only once')
  assert.equal(tuned.userData.order, 0)
  assert.ok(Math.abs(after.y - before.y - .05) < .005, `${.05} m higher: ${after.y - before.y}`)
  assert.ok(before.distanceTo(after) > .1, 'a quarter round her waist away')
  // tuning is always counted from where the grenade is written, as the catalogue's sliders are
  const away = middle(tuneBeltGrenade(tuned, { around: Math.PI / 2, above: .05, away: .03 }))
  assert.ok(Math.abs(away.distanceTo(after) - .03) < .005, `${.03} m farther from her waist: ${away.distanceTo(after)}`)
  assert.ok(Math.abs(away.y - after.y) < .001, 'at the same height')
})

test('a worn cap tried in the catalogue grows about its middle, moves by metres and takes the other look', async t => {
  modelFiles(t)
  const { milka } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const { tuneWornCap, wornCapName } = await import('/core3d/actor/derived/ww2/PartisanCap.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels(milka.models)
  const mesh = clone(loadedModel(milka.description.model))
  milka.description.dress(mesh)
  mesh.updateMatrixWorld(true)
  const box = () => new THREE.Box3().setFromObject(mesh.getObjectByName(wornCapName))
  const before = box()
  const cap = tuneWornCap(mesh.getObjectByName(wornCapName), { look: 'osnovna', size: 1.2, up: .03 })
  mesh.updateMatrixWorld(true)
  const after = box()
  assert.equal(cap.userData.worn.seat.look, 'osnovna')
  assert.equal(mesh.getObjectsByProperty('name', wornCapName).length, 1, 'one cap on her head')
  const size = b => b.getSize(new THREE.Vector3()).y
  assert.ok(Math.abs(size(after) / size(before) - 1.2) < .01, 'a fifth bigger')
  const middle = b => b.getCenter(new THREE.Vector3()).y
  assert.ok(Math.abs(middle(after) - middle(before) - .03) < .002, 'three centimetres higher')
})

test('a worn cap tilted in the catalogue raises its front about its middle', async t => {
  modelFiles(t)
  const { milka } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const { tuneWornCap, wornCapName } = await import('/core3d/actor/derived/ww2/PartisanCap.js')
  const { boneFrame } = await import('/core3d/actor/derived/ww2/wornGear.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels(milka.models)
  const mesh = clone(loadedModel(milka.description.model))
  milka.description.dress(mesh)
  mesh.updateMatrixWorld(true)
  const cap = mesh.getObjectByName(wornCapName)
  // its points as her head holds them: +Y up, +Z her face
  const points = () => {
    mesh.updateMatrixWorld(true)
    const toHead = boneFrame(cap.parent).invert().multiply(cap.matrixWorld)
    const cloth = cap.geometry.getAttribute('position')
    return Array.from({ length: cloth.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(cloth, i).applyMatrix4(toHead))
  }
  // the middle of the cap's own box, where it is on her head
  const middle = () => {
    cap.updateMatrix()
    return cap.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(cap.matrix)
  }
  const before = points(), pivot = middle()
  // the point of it furthest forward, over her brow
  const front = before.indexOf(before.reduce((best, point) => point.z > best.z ? point : best))
  tuneWornCap(cap, { tilt: 10 * Math.PI / 180 })
  const after = points()
  const raised = after[front].y - before[front].y
  assert.ok(raised > .005, `its front higher: ${raised} m`)
  assert.ok(middle().distanceTo(pivot) < 1e-6, 'about its middle')
})

test('the hair that would come out through her cap is tucked under it, and nothing else of her moves', async t => {
  modelFiles(t)
  const { zora } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const { wornCapName } = await import('/core3d/actor/derived/ww2/PartisanCap.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels(zora.models)
  const mesh = clone(loadedModel(zora.description.model))
  const whole = mesh.getObjectByProperty('isSkinnedMesh', true).geometry.getAttribute('position').array.slice()
  zora.description.dress(mesh)
  mesh.updateMatrixWorld(true)
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  const position = skin.geometry.getAttribute('position')
  const cap = new THREE.Box3().setFromObject(mesh.getObjectByName(wornCapName))
  const moved = []
  for (let i = 0; i < position.count; i++)
    if ([0, 1, 2].some(k => position.array[i * 3 + k] !== whole[i * 3 + k]))
      moved.push(skin.applyBoneTransform(i, new THREE.Vector3().fromBufferAttribute(position, i)).applyMatrix4(skin.matrixWorld))
  assert.ok([].concat(skin.material).every(({ side }) => side === THREE.DoubleSide), 'her hair is drawn from inside too')
  assert.ok(moved.length > 0, 'some of her hair came out through it')
  assert.ok(moved.every(point => cap.containsPoint(point)), 'what moved is under the cap')
  assert.notEqual(skin.geometry, loadedModel(zora.description.model).getObjectByProperty('isSkinnedMesh', true).geometry,
    'her own copy, the loaded figure as it was')
})

/** Mira dressed, as the catalogue dresses her, and her skinned mesh. */
async function dressedMira(t) {
  modelFiles(t)
  const { mira } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels(mira.models.filter(model => model.file?.endsWith('.fbx')))
  const mesh = clone(loadedModel(mira.description.model))
  mira.description.dress(mesh)
  mesh.updateMatrixWorld(true)
  return { mesh, skin: mesh.getObjectByProperty('isSkinnedMesh', true) }
}

test('Mira wears Koča\'s holster on her hip bone, at her right front, hanging from her waist', async t => {
  const { wornHolsterName } = await import('/core3d/actor/derived/ww2/PistolHolster.js')
  const { faceOf } = await import('/core3d/actor/derived/ww2/wornGear.js')
  const { mesh, skin } = await dressedMira(t)
  const holster = mesh.getObjectByName(wornHolsterName)
  assert.equal(holster.parent.name, 'mixamorigHips', 'it follows her hips')
  const box = new THREE.Box3().setFromObject(holster)
  const size = box.getSize(new THREE.Vector3())
  assert.ok(size.y > .15 && size.y < .25, `a holster's height, not a piece of his uniform: ${size.y} m`)
  const place = name => skin.skeleton.bones.find(bone => bone.name === name).getWorldPosition(new THREE.Vector3())
  const middle = box.getCenter(new THREE.Vector3()).sub(place('mixamorigHips'))
  const left = place('mixamorigLeftUpLeg').sub(place('mixamorigRightUpLeg')).setY(0).normalize()
  assert.ok(middle.dot(left) < -.05, 'on her right')
  assert.ok(middle.dot(faceOf(skin)) > 0, 'in front')
})

test('each belt grenade is an accessory of its own on any figure, Koča too, on his hips and knowing its order', async t => {
  modelFiles(t)
  const { beltGrenades, beltGrenadeName } = await import('/core3d/actor/derived/ww2/BeltGrenade.js')
  const { wearAccessory, wornAccessory } = await import('/core3d/actor/characters/accessories.js')
  const { description } = await import('/core3d/actor/derived/ww2/Partisan.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  const grenades = beltGrenades([['spoon', { around: 1.2, above: 0 }], ['spoon', { around: -1.2, above: 0 }]])
  await requestModels([description.model, ...grenades[0].models])
  const mesh = clone(loadedModel(description.model))
  for (const grenade of grenades) wearAccessory(mesh, grenade)
  assert.deepEqual(grenades.map(({ id }) => id), ['bomba-1', 'bomba-2'])
  const worn = grenades.flatMap(({ id }) => wornAccessory(mesh, id))
  assert.deepEqual(worn.map(({ name, userData }) => [name, userData.order]), [[beltGrenadeName, 0], [beltGrenadeName, 1]])
  for (const grenade of worn) assert.equal(grenade.parent.name, 'mixamorigHips')
})

test('a woman of the Partisans is dressed by her description in her first clothes, as a game shows her', async t => {
  modelFiles(t)
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  const { partisanWomen, wornModels } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  // each picture named by its file, to see which she wears
  THREE.TextureLoader.prototype.load.mock.mockImplementation(url => Object.assign(new THREE.Texture(), { name: url }))
  for (const woman of partisanWomen) {
    await requestModels(woman.models)
    const mesh = clone(loadedModel(woman.description.model))
    woman.description.dress(mesh)
    const [first] = Object.values(woman.looks)
    const maps = []
    mesh.traverse(part => part.isMesh && [part.material].flat().forEach(({ map }) => map && maps.push(map.name)))
    for (const file of new Set(Object.values(first.outfit)))
      assert.ok(maps.some(name => name?.endsWith(file)), `${woman.description.model.file} wears ${file}`)
    assert.ok(wornModels([woman]).length > 0, 'what she wears is loaded with her')
  }
})

test('a woman of the Partisans stands, walks and crouches on the ground in the men\'s motions, not above it', async t => {
  modelFiles(t)
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  const { partisanWomen } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  for (const { description, models: hers } of partisanWomen) {
    await requestModels(hers)
    for (const clip of ['idle', 'walk', 'crouch']) {
      const { model } = makeCharacter(description, { x: 0, z: 0 })
      // the clip alone, not blended with the one she starts in
      model.anim.mixer.stopAllAction()
      model.anim.actions[clip].play()
      model.anim.mixer.update(.3)
      const body = bodyBox(model.mesh)
      // unfitted, she floated 20 to 50 cm above the ground, and knelt into it
      assert.ok(Math.abs(body.min.y) < .03, `${description.model.file} ${clip}: her lowest point at ${body.min.y} m`)
    }
  }
})

test('Peko wears the common cap in his own look, in either of his clothes, his modelled cap taken off', async t => {
  modelFiles(t)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const { wornAccessory } = await import('/core3d/actor/characters/accessories.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  const peko = ww2.find(({ id }) => id === 'peko-dapcevic-3d')
  await requestModels(peko.block.models)
  for (const [look, picture] of [['bluza-1944', 'cap-art.webp'], ['pixel-art', 'pixel-art/cap-art.webp']]) {
    const mesh = clone(loadedModel(peko.block.description.model))
    peko.looks.find(({ id }) => id === look).value.dressOf({})(mesh)
    const [cap] = wornAccessory(mesh, 'kapa')
    assert.equal(cap.parent.name, 'mixamorigHead', look)
    assert.equal(cap.material.map.userData.url, `/assets/models/character/soldier/peko-dapcevic/${picture}`, look)
    const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
    const modelled = skin.material.findIndex(({ name }) => name === 'mat_0-2cefef40.jpg')
    assert.ok(!skin.geometry.groups.some(({ materialIndex }) => materialIndex === modelled), `${look}: his own cap is off`)
  }
})

test('the SS gunner\'s own pack comes off his back, sits where it was and moves when tuned', async t => {
  modelFiles(t)
  const { tuneWornPack, wearOwnPack } = await import('/core3d/actor/derived/ww2/CapturedPack.js')
  const { gunner } = await import('/core3d/actor/derived/ww2/GermanMachineGunner.js')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  await requestModels([gunner.model])
  const mesh = clone(loadedModel(gunner.model))
  mesh.updateMatrixWorld(true)
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  const packIndices = skin.material.flatMap(({ name }, index) => ['mat_2-3359AD00.jpg', 'mat_8-3753F6A0.jpg'].includes(name) ? [index] : [])
  const bodyBack = new THREE.Box3().setFromObject(skin, true)

  const pack = wearOwnPack(mesh)
  assert.equal(pack.parent.name, 'mixamorigSpine2')
  assert.ok(!skin.geometry.groups.some(({ materialIndex }) => packIndices.includes(materialIndex)), 'his back is without it')
  mesh.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(pack, true)
  assert.ok(bodyBack.containsBox(box.clone().expandByScalar(-.01)), 'it sits where it was, within him as he was')
  tuneWornPack(pack, { up: .05 })
  mesh.updateMatrixWorld(true)
  assert.ok(Math.abs(new THREE.Box3().setFromObject(pack, true).min.y - box.min.y - .05) < .005, 'raised 5 cm')
})
