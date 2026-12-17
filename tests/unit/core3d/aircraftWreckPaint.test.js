import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import wreckPaint from '/core3d/actor/aircraft/wreckPaint.js'
import WarplaneModel from '/core3d/actor/aircraft/WarplaneModel.js'
import Warplane from '/core/gameplay/bodies/aircraft/Warplane.js'
import GameClock from '/core/runtime/GameClock.js'
import { createPageElements } from '../helpers/dom.js'

/** A plane of two parts sharing one paint, 10 m across and 8 m long, its nose toward `nose`, and a marking on it. */
function planeOf(nose = new THREE.Vector3(0, 0, -1)) {
  const paint = new THREE.MeshStandardMaterial({ color: 0x667755, transparent: true, alphaTest: .4 })
  const plane = new THREE.Group()
  const wings = new THREE.Mesh(new THREE.BoxGeometry(10, .3, 2), paint)
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1, 1.5, 8), paint)
  fuselage.lookAt(nose)
  const marking = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial())
  marking.name = 'Markings'
  plane.add(wings, fuselage, marking)
  return { plane, paint, wings, fuselage, marking }
}

/** What `material` puts on its shader: its uniforms and code, with the art's picture standing in. */
function compiled(t, material) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const shader = { uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <map_fragment>' }
  material.onBeforeCompile(shader)
  return shader
}

/** Where `point` of `part` falls in the art's frame: 0 to 1 over the plane, x from the left wing tip, z from the nose. */
function projected(shader, part, point) {
  return point.clone().applyMatrix4(part.matrixWorld.clone().invert()).applyMatrix4(shader.uniforms.wreckProjection.value)
}

test('a wreck is drawn on one plane\'s own copies of its paint, its markings clean, and taken off gives its paint back', t => {
  const { plane, paint, wings, fuselage, marking } = planeOf()
  const twin = plane.clone()
  const look = wreckPaint(plane)
  look.show()
  assert.notEqual(wings.material, paint, 'the wings wear the wreck')
  assert.notEqual(fuselage.material, paint)
  assert.equal(marking.material.type, 'MeshBasicMaterial', 'the marking stays as it was')
  assert.equal(twin.children[0].material, paint, 'the model the plane was cloned from, and its other copies, keep their paint')
  assert.equal(wings.material.alphaTest, .4, 'its own alpha stays')
  assert.equal(wings.material.transparent, true)
  const shader = compiled(t, wings.material)
  assert.match(shader.fragmentShader, /wreckSurface\(\)/)
  assert.doesNotMatch(shader.fragmentShader, /\bflat\b/, 'no word GLSL keeps for itself')
  look.hide()
  assert.equal(wings.material, paint, 'Reset gives its paint back')
  look.show()
  look.dispose()
  assert.equal(fuselage.material, paint, 'and so does its end')
})

test('the art lies over the plane\'s bounds, its nose first and its left wing tip at the left, however its model is turned', t => {
  for (const [nose, frame] of [
    [new THREE.Vector3(0, 0, -1), undefined],
    // the Ju 52 has its nose along +x and its left wing along -z
    [new THREE.Vector3(1, 0, 0), new THREE.Matrix4().makeRotationY(Math.PI / 2)],
  ]) {
    const { plane, wings, fuselage } = planeOf(nose)
    if (nose.x) wings.rotation.y = Math.PI / 2
    plane.updateMatrixWorld(true)
    wreckPaint(plane, frame).show()
    const nosePoint = projected(compiled(t, fuselage.material), fuselage, nose.clone().multiplyScalar(4))
    assert.ok(Math.abs(nosePoint.z) < 1e-6, `the nose is where the art's is, ${nosePoint.z}`)
    const left = new THREE.Vector3(0, 1, 0).cross(nose).multiplyScalar(5)
    const tip = projected(compiled(t, wings.material), wings, left)
    assert.ok(Math.abs(tip.x) < 1e-6, `the left wing tip is the art's left edge, ${tip.x}`)
  }
})

test('a plane wears its drawn wreck only while it lies a cold wreck, and its paint again once it falls or ends', () => {
  createPageElements()
  const body = new Warplane({ clock: new GameClock(), size: { length: 8, height: 1.5, width: 10 }, y: 30 })
  const { plane, paint } = planeOf()
  const model = new WarplaneModel(body, { mesh: plane })
  const wings = model.mesh.children[0]
  model.update(1 / 30, 0)
  assert.equal(wings.material, paint, 'in flight it has its paint')
  body.setState('wreck')
  model.update(1 / 30, 0)
  assert.notEqual(wings.material, paint, 'the cold wreck is drawn')
  body.setState('dead')
  model.update(1 / 30, 0)
  assert.equal(wings.material, paint, 'chosen dead after it, it falls in its paint')
  body.setState('wreck')
  model.update(1 / 30, 0)
  model.end()
  assert.equal(wings.material, paint, 'its end, as Reset ends it, gives its paint back')
  assert.equal(plane.children[0].material, paint, 'the loaded model keeps its own')
})

test('a plane shot down, falling or lying a cold wreck, has no pilot in its cockpit, and Reset seats the pilot again', () => {
  createPageElements()
  const body = new Warplane({ clock: new GameClock(), size: { length: 8, height: 1.5, width: 10 }, y: 30 })
  const { plane } = planeOf()
  const seated = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(.4, .8, .4)))
  seated.name = 'pilot'
  plane.add(seated)
  const model = new WarplaneModel(body, { mesh: plane })
  const pilot = model.mesh.getObjectByName('pilot')
  model.update(1 / 30, 0)
  assert.equal(pilot.visible, true, 'in flight the pilot sits in the cockpit')
  for (const state of ['dead', 'wreck']) {
    body.setState(state)
    model.update(1 / 30, 0)
    assert.equal(pilot.visible, false, state)
  }
  model.end()
  assert.equal(seated.visible, true, 'the loaded model keeps its pilot')
})
