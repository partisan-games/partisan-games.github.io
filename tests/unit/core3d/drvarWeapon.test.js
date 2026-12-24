import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { Box3, Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import Firearm, { firearmOf } from '/core/gameplay/Firearm.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { requestClip } from '/core3d/actor/characters/laterClips.js'
import withClips from '/core3d/actor/characters/withClips.js'
import { motionFilesFromDisk } from '../helpers/motions.js'
import { glbFilesFromDisk } from '../helpers/glbFiles.js'
import { description as rifle } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { description as machineGun } from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { firstPersonArms, popVlado } from '/core3d/actor/derived/ww2/PopVlado.js'
import { mp40 } from '/core3d/actor/weaponModels.js'
import WeaponView from '/core3d/actor/WeaponView.js'

function visibleShape(model, camera) {
  let top = -1, vertices = 0
  const point = new Vector3()
  model.traverse(part => {
    if (!part.isMesh) return
    const { index, attributes: { position } } = part.geometry
    const verticesInUse = new Set(index?.array ?? Array.from({ length: position.count }, (_, i) => i))
    for (const i of verticesInUse) {
      part.getVertexPosition(i, point).applyMatrix4(part.matrixWorld)
      if (point.z >= -camera.near) continue
      point.project(camera)
      if (Math.abs(point.x) > 1 || Math.abs(point.y) > 1) continue
      vertices++
      top = Math.max(top, point.y)
    }
  })
  return { top, vertices }
}

test('the selected Drvar weapon is visible below the crosshair on desktop and portrait screens', async t => {
  const pictures = []
  t.mock.method(TextureLoader.prototype, 'load', (url, ready) => {
    pictures.push(url)
    const texture = new Texture()
    queueMicrotask(() => ready?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const weapons = [
    { firearm: 'mauserM24', model: rifle.twoHandedWeapon, sections: [[.3698, .8335, .999], [.4202, .8335, .9]] },
    { firearm: 'mp40', model: mp40, shortHold: true, sections: [[.5, .8769, .999], [.5, .8769, .9]] },
    { firearm: 'mg42', model: machineGun.twoHandedWeapon, sections: [[.5021, .7615, .999], [.5021, .7615, .9]] },
  ]
  motionFilesFromDisk(t)
  glbFilesFromDisk(t)
  const { model: figure } = withClips({ ...popVlado.description, model: firstPersonArms.model }, [])
  await requestModels([figure, ...weapons.map(({ model }) => model)])
  const clip = await requestClip(figure, 'Rifle Aiming Idle')
  const player = { shotsFired: 0, vx: 0, vz: 0 }
  let firearm = new Firearm(firearmOf(weapons[0].firearm))
  pictures.length = 0
  const view = new WeaponView(player, () => firearm, weapons[0], { figure: loadedModel(figure), clip, dress: firstPersonArms.dress })
  assert.ok(pictures.some(url => url.includes('maslinasta-bluza-3-art.webp')), 'the actual player clothes are applied')
  assert.ok(!pictures.some(url => url.includes('maslinasta-bluza-0-art.webp')), 'first-person arms do not load the removed pack')
  assert.ok(!pictures.some(url => /winston[-_](face|hair|teeth|eyes)/.test(url)), 'nor the head they never show')
  const renderer = {
    autoClear: true,
    info: { autoReset: true },
    clearDepth() {},
    render(scene, camera) {
      assert.equal(this.autoClear, false)
      assert.equal(this.info.autoReset, false)
      scene.updateMatrixWorld(true)
      camera.updateMatrixWorld(true)
    },
  }
  const assertAim = () => {
    const bore = new Vector3(0, 0, -1).applyQuaternion(view.pose.quaternion)
    const distance = (-12 - view.pose.position.z) / bore.z
    const projected = view.pose.position.clone().addScaledVector(bore, distance).project(view.overlay.camera)
    assert.ok(Math.hypot(projected.x, projected.y) < 1e-6, 'the bore points toward the centre of the crosshair')
  }
  for (const weapon of [...weapons, weapons[0]]) {
    firearm = new Firearm(firearmOf(weapon.firearm))
    view.equip(weapon)
    view.update(0)
    const grip = view.models.get(weapon.model)
    const { min, max } = new Box3().setFromObject(loadedModel(weapon.model))
    const size = max.clone().sub(min)
    const gripAnchor = new Vector3().fromArray(weapon.model.hold.grip)
    const barrelPoints = weapon.sections.map(section => new Vector3().fromArray(section).sub(gripAnchor).multiply(size))
    assert.equal(grip.rifle.parent, grip.right)
    assert.equal(grip.rifle.visible, true)
    assert.equal([...view.models.values()].filter(({ rifle }) => rifle.visible).length, 1)
    for (const aspect of [16 / 9, .55]) {
      view.render(renderer, aspect)
      const { top, vertices } = visibleShape(grip.rifle, view.overlay.camera)
      assert.ok(vertices > 60, `${vertices} visible vertices for ${weapon.firearm}`)
      assert.ok(top < 0, `the weapon stays below the reticle for ${weapon.firearm}: ${top}`)
      const muzzle = grip.muzzle.getWorldPosition(new Vector3())
      assert.ok(muzzle.distanceTo(view.pose.position) < 1e-6, 'the weapon frame is anchored at the model muzzle')
      const bore = new Vector3(0, 0, 1).transformDirection(grip.muzzle.matrixWorld)
      assert.ok(bore.dot(view.direction) > .99999, 'the model barrel points forward through the crosshair')
      const [front, rear] = barrelPoints.map(point => grip.held.localToWorld(point.clone()))
      const centerline = front.clone().sub(rear)
      const intersection = front.addScaledVector(centerline, (-12 - front.z) / centerline.z).project(view.overlay.camera)
      assert.ok(Math.hypot(intersection.x, intersection.y) < .003, `the real barrel points at the reticle for ${weapon.firearm}`)
      let armVertices = 0
      view.figure.traverse(part => {
        if (part.isSkinnedMesh) armVertices += visibleShape(part, view.overlay.camera).vertices
      })
      assert.ok(armVertices > 0, `the original skinned arms are visible for ${weapon.firearm}`)
      assertAim()
    }
  }
  assert.equal(renderer.autoClear, true)
  assert.equal(renderer.info.autoReset, true)
  const resting = view.pose.position.clone()
  player.shotsFired++
  view.update(0)
  assert.ok(view.pose.position.z > resting.z)
  assertAim()
  view.update(1)
  firearm.rounds = 0
  firearm.wait = firearm.reload / 2
  view.update(0)
  assert.ok(view.pose.position.y < resting.y)
  assertAim()
})
