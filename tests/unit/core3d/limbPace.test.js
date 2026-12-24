import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createPageElements } from '../helpers/dom.js'

createPageElements()
const { default: LimbPace, unseenFrames } = await import('/core3d/actor/characters/LimbPace.js')
const { default: lowestPoint } = await import('/core3d/actor/characters/lowestPoint.js')

/** A figure in a scene that draws it, or not, once a frame, as Scene3D and three.js do. */
function staged() {
  const scene = new THREE.Scene(), figure = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry())
  scene.add(figure.add(body))
  const limbs = new LimbPace(figure)
  const draw = shown => {
    scene.userData.drawn = (scene.userData.drawn ?? 0) + 1
    if (shown) body.onBeforeRender({}, scene)
  }
  return { limbs, draw }
}

test('the limbs of a figure on the screen move in every frame, by its time', () => {
  const { limbs, draw } = staged()
  for (let i = 0; i < 10; i++) {
    assert.equal(limbs.due(.25), .25)
    draw(true)
  }
})

test('the limbs of an unseen figure move now and then, by all the time passed, and at once when it is seen', () => {
  const { limbs, draw } = staged()
  limbs.due(.25)
  let moved = 0, time = 0
  for (let i = 0; i < unseenFrames * 5; i++) {
    draw(false)
    const due = limbs.due(.25)
    if (due === null) continue
    moved++
    time += due
  }
  assert.equal(moved, 5)
  assert.equal(time, unseenFrames * 5 * .25, 'no time is lost')
  draw(false)
  assert.equal(limbs.due(.25), null)
  draw(true)
  assert.equal(limbs.due(.25), .5)
  limbs.outOfSight = true
  assert.equal(limbs.due(.25), null, 'taken away by its scene')
})

test('a seen figure may move every few frames, as one far off, and one in no drawn scene moves in every frame', () => {
  const { limbs, draw } = staged()
  limbs.due(.25)
  const due = []
  for (let i = 0; i < 6; i++) {
    draw(true)
    due.push(limbs.due(.25, 3))
  }
  assert.deepEqual(due, [null, null, .75, null, null, .75])
  const alone = new LimbPace(new THREE.Group())
  assert.deepEqual([alone.due(.25), alone.due(.25)], [.25, .25])
})

test('the lowest point of a bent figure is found from its outermost vertices, within a centimetre or two', () => {
  // a limb 1.8 m long and as thick as an arm, of three bones, with a rigid gun beside it
  const geometry = new THREE.CapsuleGeometry(.12, 1.56, 8, 16, 24)
  const { position } = geometry.attributes, indices = [], weights = []
  for (let i = 0; i < position.count; i++) {
    const along = THREE.MathUtils.clamp((position.getY(i) + .9) / .6, 0, 2.999), bone = Math.min(1, Math.floor(along))
    indices.push(bone, bone + 1, 0, 0)
    weights.push(1 - THREE.MathUtils.clamp(along - bone, 0, 1), THREE.MathUtils.clamp(along - bone, 0, 1), 0, 0)
  }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4))
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4))
  const bones = [-.9, .6, .6].map(y => {
    const bone = new THREE.Bone()
    bone.position.y = y
    return bone
  })
  bones[0].add(bones[1])
  bones[1].add(bones[2])
  const limb = new THREE.SkinnedMesh(geometry, new THREE.MeshBasicMaterial())
  limb.add(bones[0])
  limb.bind(new THREE.Skeleton(bones))
  const gun = new THREE.Mesh(new THREE.BoxGeometry(.05, .1, 1.1))
  bones[1].add(gun)
  const figure = new THREE.Group().add(limb)
  const identity = new THREE.Matrix4()
  for (let pose = 0; pose < 12; pose++) {
    figure.rotation.set(pose * .3, pose * .5, pose * .2)
    bones[1].rotation.set(pose * .1, 0, -pose * .15)
    bones[2].rotation.set(-pose * .12, 0, pose * .1)
    figure.updateMatrixWorld(true)
    const exact = new THREE.Box3().setFromObject(figure, true).min.y
    const found = lowestPoint(figure, identity)
    assert.ok(found >= exact - 1e-9 && found - exact < .015, `pose ${pose}: ${found} for ${exact}`)
  }
})
