import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import MovingCopies from '/core3d/assets/MovingCopies.js'

const placeOf = (mesh, i) => {
  const at = new THREE.Matrix4()
  mesh.getMatrixAt(i, at)
  return new THREE.Vector3().setFromMatrixPosition(at)
}

test('copies that ride on bodies are drawn in one set, where their bodies carry them, those in view alone', () => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .1, 500)
  const geometry = new THREE.BoxGeometry(1, 1, 1), look = new THREE.MeshLambertMaterial()
  const copies = new MovingCopies({ scene, camera, near: 20 })
  // more than a set has room for at first, in a line ahead of the camera
  const bodies = Array.from({ length: 40 }, (_, i) => {
    const body = new THREE.Group(), copy = new THREE.Mesh(geometry, look)
    body.position.z = -30 - i
    copy.position.y = -.5
    scene.add(body.add(copy))
    copies.add(copy)
    return body
  })
  copies.update()
  const sets = () => scene.children.filter(child => child.isInstancedMesh)
  const [set] = sets()
  assert.equal(sets().length, 1)
  assert.equal(set.count, 40)
  assert.ok(set.material.visible)
  assert.ok(bodies.every(({ children: [copy] }) => !copy.material.visible), 'no copy draws itself')

  bodies[0].position.set(1, 3, -40)
  bodies[1].children[0].scale.y = .5
  copies.update()
  assert.deepEqual(placeOf(set, 0).toArray(), [1, 2.5, -40], 'pushed by the physics')
  const squashed = new THREE.Matrix4()
  set.getMatrixAt(1, squashed)
  assert.equal(new THREE.Vector3().setFromMatrixScale(squashed).y, .5)

  scene.remove(bodies[2])
  copies.update()
  assert.equal(set.count, 39, 'one taken out of the scene is gone')

  camera.position.z = -100
  copies.update()
  assert.equal(set.count, 0, 'all behind the camera')
  camera.position.z = -75
  copies.update()
  assert.ok(set.count > 0 && set.count < 39, 'behind it, but near enough for their shadows to fall into view')
  assert.equal(new THREE.Raycaster(new THREE.Vector3(1, 2.5, 0), new THREE.Vector3(0, 0, -1)).intersectObjects(bodies)[0].object,
    bodies[0].children[0], 'a shot still strikes them')
})
