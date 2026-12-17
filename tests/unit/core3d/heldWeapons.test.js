import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'

const palm = (figure, side) => {
  const thumb = figure.getObjectByName(`mixamorig${side}HandThumb1`).getWorldPosition(new THREE.Vector3())
  return thumb.lerp(figure.getObjectByName(`mixamorig${side}HandIndex1`).getWorldPosition(new THREE.Vector3()), .5)
}

/** The models' files load from disk, their pictures as blank ones. */
function modelFiles(t) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (_name, onLoad) => {
    const texture = new THREE.Texture()
    if (onLoad) queueMicrotask(() => onLoad(texture))
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  for (const Loader of [GLTFLoader, FBXLoader]) t.mock.method(Loader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    return Loader === GLTFLoader ? new Loader().parseAsync(buffer, '') : new Loader().parse(buffer, '')
  })
}

test('any character holds any gun in both hands at its real length, and takes another while it plays', async t => {
  modelFiles(t)
  const weapons = await import('/core3d/actor/weaponModels.js')
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { default: Animator } = await import('/core3d/actor/Animator.js')
  const figures = await Promise.all(['GermanSoldier', 'GermanMachineGunner', 'PartisanLowpoly']
    .map(async name => (await import(`/core3d/actor/derived/ww2/${name}.js`)).description))
  const guns = Object.values(weapons).filter(gun => gun.hold)
  await requestModels([...figures.map(figure => figure.model), ...guns], { parallelAnimations: true })

  for (const { model, animDict } of figures) {
    const source = loadedModel(model)
    const mesh = clone(source)
    const anim = new Animator({ mesh, animations: source.userData.animations, animDict, twoHandedWeapon: weapons.rifle })
    const rifle = anim.twoHandedWeapon
    anim.actions.idle.play()
    anim.update(.4)
    for (const gun of guns) {
      anim.hold(gun)
      anim.update(.1)
      const held = anim.twoHandedWeapon
      const name = `${model.file} with ${gun.file}`
      assert.equal(mesh.getObjectByName('mixamorigRightHand').children.filter(part => part.isGroup).length, 1, name)
      const length = new THREE.Box3().setFromObject(loadedModel(gun)).getSize(new THREE.Vector3()).z
        * held.getWorldScale(new THREE.Vector3()).x
      assert.ok(Math.abs(length - gun.hold.length) < .01, `${name}: ${length} m long`)
      assert.ok(held.getWorldPosition(new THREE.Vector3()).distanceTo(palm(mesh, 'Right')) < .001, `${name}: grip in the right hand`)
      const fore = held.localToWorld(anim.grip.support.clone())
      assert.ok(fore.distanceTo(palm(mesh, 'Left')) < .01, `${name}: fore-end in the left hand`)
    }
    anim.hold(weapons.rifle)
    assert.equal(anim.twoHandedWeapon, rifle, 'a gun taken again is the one it held')
    anim.hold(null)
    assert.equal(anim.twoHandedWeapon, null)
    assert.equal(rifle.parent, null, 'a gun put away leaves the hand')
    // put down on the ground at its size in the world, then taken up again
    rifle.scale.setScalar(1)
    anim.hold(weapons.rifle)
    anim.update(.1)
    const length = new THREE.Box3().setFromObject(loadedModel(weapons.rifle)).getSize(new THREE.Vector3()).z
      * rifle.getWorldScale(new THREE.Vector3()).x
    assert.ok(Math.abs(length - weapons.rifle.hold.length) < .01, `${model.file}: the rifle taken up again is ${length} m long`)
  }
})

test('a gun shifted in the hands moves along its barrel by metres and turns as a plane turns, the hands staying put', async t => {
  modelFiles(t)
  const weapons = await import('/core3d/actor/weaponModels.js')
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { default: Animator } = await import('/core3d/actor/Animator.js')
  const { description: { model, animDict } } = await import('/core3d/actor/derived/ww2/PartisanLowpoly.js')
  await requestModels([model, weapons.rifle], { parallelAnimations: true })
  const source = loadedModel(model)
  const mesh = clone(source)
  const anim = new Animator({ mesh, animations: source.userData.animations, animDict, twoHandedWeapon: weapons.rifle })
  anim.actions.idle.play()
  anim.update(.4)
  const muzzle = () => anim.muzzle.getWorldPosition(new THREE.Vector3())
  const before = muzzle(), hands = anim.twoHandedWeapon.getWorldPosition(new THREE.Vector3())
  anim.grip.shift({ along: .1 })
  mesh.updateMatrixWorld(true)
  assert.ok(Math.abs(muzzle().distanceTo(before) - .1) < .002, 'the muzzle ten centimetres on')
  assert.ok(anim.twoHandedWeapon.getWorldPosition(new THREE.Vector3()).distanceTo(hands) < 1e-6, 'the grip where the hand is')
  anim.grip.shift({ roll: Math.PI / 2 })
  assert.ok(Math.abs(anim.grip.held.rotation.z - Math.PI / 2) < 1e-9)
  anim.grip.shift()
  mesh.updateMatrixWorld(true)
  const level = muzzle()
  anim.grip.shift({ pitch: .2 })
  mesh.updateMatrixWorld(true)
  // how high the muzzle is over the grip, along the gun's up in the hands
  const gunUp = new THREE.Vector3(0, 1, 0).applyQuaternion(anim.twoHandedWeapon.getWorldQuaternion(new THREE.Quaternion()))
  const rise = point => point.clone().sub(hands).normalize().dot(gunUp)
  assert.ok(rise(muzzle()) > rise(level), 'tilted, the muzzle is higher over the grip')
  anim.grip.shift({ yaw: .2 })
  mesh.updateMatrixWorld(true)
  const gunLeft = new THREE.Vector3(1, 0, 0).applyQuaternion(anim.twoHandedWeapon.getWorldQuaternion(new THREE.Quaternion()))
  assert.ok(muzzle().sub(hands).dot(gunLeft) > level.clone().sub(hands).dot(gunLeft) + .05, 'turned, the muzzle goes to its left')
})

test('while the right hand throws a grenade, the left holds the gun alone as it held it, then both take it again', async t => {
  modelFiles(t)
  const { rifle } = await import('/core3d/actor/weaponModels.js')
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { default: Animator } = await import('/core3d/actor/Animator.js')
  const { grenadier } = await import('/core3d/actor/derived/ww2/GermanSoldier.js')
  await requestModels([grenadier.model, rifle], { parallelAnimations: true })
  const source = loadedModel(grenadier.model)
  const mesh = clone(source)
  const anim = new Animator({ mesh, animations: source.userData.animations, animDict: grenadier.animDict, twoHandedWeapon: rifle })
  const left = mesh.getObjectByName('mixamorigLeftHand'), right = mesh.getObjectByName('mixamorigRightHand')
  const gun = anim.twoHandedWeapon
  anim.actions.throw.play()
  anim.update(.05)
  const inLeft = () => left.matrixWorld.clone().invert().multiply(gun.matrixWorld)
  anim.grip.holdLeft(true)
  mesh.updateMatrixWorld(true)
  const held = inLeft()
  // the throw swings the right hand far from the left
  anim.update(1.75)
  mesh.updateMatrixWorld(true)
  assert.equal(gun.parent, left, 'the right hand let go')
  assert.ok(inLeft().elements.every((value, i) => Math.abs(value - held.elements[i]) < 1e-6), 'the left holds it as it did')
  anim.grip.holdLeft(false)
  anim.update(0)
  mesh.updateMatrixWorld(true)
  assert.equal(gun.parent, right)
  assert.ok(gun.getWorldPosition(new THREE.Vector3()).distanceTo(palm(mesh, 'Right')) < .001, 'the grip in the right hand again')
})

test('a grenade shows in the right hand from the start of the throw until it leaves the hand', async t => {
  modelFiles(t)
  const { rifle } = await import('/core3d/actor/weaponModels.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  const { default: GrenadeHand } = await import('/core/gameplay/bodies/characters/GrenadeHand.js')
  const { default: GrenadeInHand } = await import('/core3d/actor/characters/GrenadeInHand.js')
  const { grenadeModels } = await import('/core3d/actor/GrenadeModel.js')
  const { grenadier } = await import('/core3d/actor/derived/ww2/GermanSoldier.js')
  await requestModels([grenadier.model, rifle, grenadeModels.stick], { parallelAnimations: true })
  const { body, model } = makeCharacter(grenadier)
  const hand = new GrenadeHand(body)
  const held = new GrenadeInHand(hand, model.mesh, grenadeModels.stick)
  const frame = () => {
    for (const part of [hand, body, hand.grenade, model, held]) part.update(1 / 30)
  }
  frame()
  assert.equal(held.held.visible, false, 'not before the throw')
  body.attack('throw')
  frame()
  assert.equal(held.held.visible, true, 'in his hand as the throw begins')
  assert.equal(held.held.parent, model.mesh.getObjectByName('mixamorigRightHand'))
  while (!hand.grenade.active) frame()
  assert.equal(held.held.visible, false, 'gone from the hand once it flies')
  held.end()
  assert.equal(held.held.parent, null)
})

test('a flying grenade keeps the turn, centre and scale its model was loaded with, as in the hand', async t => {
  modelFiles(t)
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { default: Grenade } = await import('/core/gameplay/bodies/projectiles/Grenade.js')
  const { default: GrenadeModel, grenadeModels } = await import('/core3d/actor/GrenadeModel.js')
  await requestModels([grenadeModels.spoon])
  const loaded = loadedModel(grenadeModels.spoon)
  const grenade = new Grenade({ fuse: 4 })
  const view = new GrenadeModel(grenade, { model: grenadeModels.spoon })
  grenade.launch({ x: 1, y: 1.7, z: 0 }, { x: 10, y: 5, z: 0 })
  grenade.update(.3)
  view.update(.3)
  const [model] = view.shell.children
  assert.ok(model.quaternion.equals(loaded.quaternion) && model.position.equals(loaded.position) && model.scale.equals(loaded.scale))
  assert.ok(view.shell.position.distanceTo(new THREE.Vector3(grenade.x, grenade.y, grenade.z)) < 1e-9, 'where it flies')
})

test('a gun with parts facing inward, the flame gun, is drawn from both sides, not with holes', async t => {
  modelFiles(t)
  const { flameGun } = await import('/core3d/actor/weaponModels.js')
  const { loadedModel, requestModels } = await import('/core3d/assets/models.js')
  await requestModels([flameGun])
  const materials = []
  loadedModel(flameGun).traverse(part => part.isMesh && materials.push(...[part.material].flat()))
  assert.ok(materials.length && materials.every(material => material.side === THREE.DoubleSide))
})

test('the Chetnik gunner made on Nikoletina holds his MG 34 as Nikoletina holds his MG 42', async() => {
  const { description: nikoletina } = await import('/core3d/actor/derived/ww2/SovietPartisan.js')
  const { description: chetnik } = await import('/core3d/actor/derived/ww2/ChetnikSubara.js')
  assert.equal(chetnik.twoHandedWeapon.firearm, 'mg34')
  assert.deepEqual(chetnik.twoHandedWeapon.hold.shift, nikoletina.twoHandedWeapon.hold.shift)
})

test('while the right hand salutes, the left holds the gun upright at its side, its butt on the ground', async t => {
  modelFiles(t)
  const { rifle } = await import('/core3d/actor/weaponModels.js')
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { default: Animator } = await import('/core3d/actor/Animator.js')
  const { grenadier } = await import('/core3d/actor/derived/ww2/GermanSoldier.js')
  await requestModels([grenadier.model, rifle], { parallelAnimations: true })
  const source = loadedModel(grenadier.model)
  const mesh = clone(source)
  const anim = new Animator({ mesh, animations: source.userData.animations, animDict: grenadier.animDict, twoHandedWeapon: rifle })
  const left = mesh.getObjectByName('mixamorigLeftHand'), right = mesh.getObjectByName('mixamorigRightHand')
  const gun = anim.twoHandedWeapon
  anim.grip.holdUpright(true)
  anim.update(.05)
  mesh.updateMatrixWorld(true)
  assert.equal(gun.parent, left, 'the right hand let go')
  const barrel = anim.muzzle.getWorldDirection(new THREE.Vector3())
  assert.ok(barrel.y > .999, `the muzzle up: ${barrel.y}`)
  // its fore-end, on the line of its barrel, in the hand
  const fore = gun.localToWorld(new THREE.Vector3(...anim.grip.fore.toArray().slice(0, 2), 0))
  const hand = left.localToWorld(anim.grip.leftFist.clone())
  assert.ok(Math.hypot(hand.x - fore.x, hand.z - fore.z) < .001, 'the left hand round it')
  const lowest = new THREE.Box3().setFromObject(gun).min.y
  assert.ok(Math.abs(lowest - mesh.getWorldPosition(new THREE.Vector3()).y) < .01, `its butt on the ground: ${lowest}`)
  anim.grip.holdUpright(false)
  anim.update(0)
  mesh.updateMatrixWorld(true)
  assert.equal(gun.parent, right)
  assert.ok(gun.getWorldPosition(new THREE.Vector3()).distanceTo(palm(mesh, 'Right')) < .001, 'the grip in the right hand again')
})

test('a pistol is put away while the hand that holds it salutes, and held again after', async t => {
  modelFiles(t)
  const { luger } = await import('/core3d/actor/weaponModels.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  const { default: armedWith } = await import('/core3d/actor/characters/armedWith.js')
  const { saluting } = await import('/core3d/actor/characters/salute.js')
  const { grenadier } = await import('/core3d/actor/derived/ww2/GermanSoldier.js')
  const officer = saluting(armedWith(grenadier, luger))
  await requestModels([officer.model, luger], { parallelAnimations: true })
  const { body, model } = makeCharacter(officer)
  const pistol = model.anim.rightHandWeapon
  const frame = () => [body, model].forEach(part => part.update(1 / 30))
  frame()
  assert.equal(pistol.visible, true, 'in his hand at first')
  body.attack('salute')
  frame()
  assert.equal(pistol.visible, false, 'away while he salutes')
  while (body.swing) frame()
  frame()
  assert.equal(pistol.visible, true, 'in his hand again')
})
