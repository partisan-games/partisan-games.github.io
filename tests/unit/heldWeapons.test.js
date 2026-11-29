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

test('any character holds any gun in both hands at its real length, and takes another while it plays', async t => {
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
  }
})
