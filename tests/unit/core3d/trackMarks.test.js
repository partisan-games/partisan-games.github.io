import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createPageElements } from '../helpers/dom.js'

test('track marks lie behind the wheels, fade by game time and leave nothing behind when their game ends', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { default: TrackMarks, trackMarks } = await import('/core3d/physics/TrackMarks.js')
  const scene = new THREE.Scene()
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100).rotateX(-Math.PI / 2))
  scene.add(ground)
  ground.updateMatrixWorld()
  const mesh = new THREE.Object3D()
  const wheelMeshes = Array.from({ length: 4 }, () => new THREE.Object3D())
  const marks = new TrackMarks({ scene })
  for (let z = 0; z < 3; z += .5) {
    for (const wheel of wheelMeshes) wheel.position.set(0, .3, z)
    marks.leave({ mesh, wheelMeshes, ground })
  }
  assert.equal(marks.marks.length, 12, 'one under each rear wheel each time')
  marks.update(trackMarks.fade / 2)
  assert.ok(Math.abs(marks.marks[0].mark.material.opacity - trackMarks.opacity / 2) < 1e-9, 'half faded halfway')
  const [{ mark }] = marks.marks
  const disposed = t.mock.method(mark.geometry, 'dispose')
  marks.update(trackMarks.fade)
  assert.equal(marks.marks.length, 0)
  assert.equal(disposed.mock.callCount(), 1, 'a faded mark frees its geometry')
  marks.leave({ mesh, wheelMeshes, ground })
  marks.end()
  assert.equal(scene.children.length, 1, 'only the ground is left')
  const next = new TrackMarks({ scene: new THREE.Scene() })
  assert.equal(next.marks.length, 0, 'a new game starts with no marks of the last')
})
