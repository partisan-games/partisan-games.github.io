import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bone, BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, Mesh, PerspectiveCamera, Scene, Skeleton, SkinnedMesh,
  Sprite, Uint16BufferAttribute, Vector3 } from 'three'
import { createPageElements } from '../helpers/dom.js'

test('the stage frames the scaled, posed skin before its first render', async() => {
  createPageElements()
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const { openingZoom3D } = await import('/catalog/scales.js')
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute([-50, 0, 0, 50, 0, 0, 0, 200, 0], 3))
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(new Uint16Array(12), 4))
  geometry.setAttribute('skinWeight', new Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4))
  const skin = new SkinnedMesh(geometry), bone = new Bone()
  skin.add(bone)
  skin.bind(new Skeleton([bone]))
  const mesh = new Group()
  mesh.add(skin)
  mesh.scale.setScalar(.025)
  bone.position.y = 60
  for (const aspect of [16 / 9, 9 / 16]) {
    const target = new Vector3(), camera = new PerspectiveCamera(75, aspect)
    const controls = { target, update() {
      camera.lookAt(target)
      camera.updateMatrixWorld()
    } }
    const stage = Object.assign(Object.create(Stage3D.prototype), { camera, controls })
    stage.frameWhole(mesh, Math.tan(camera.fov * Math.PI / 360))
    controls.update()
    assert.ok(Math.abs(target.y - 4) < .001, 'the five-metre posed mesh begins 1.5 m above the origin')
    const fits = camera.position.distanceTo(target)
    assert.ok(fits < 10, 'the camera fits the actor at world scale')
    for (let i = 0; i < geometry.attributes.position.count; i++) {
      const vertex = skin.localToWorld(skin.getVertexPosition(i, new Vector3())).project(camera)
      assert.ok(Math.abs(vertex.x) <= .58 && Math.abs(vertex.y) <= .76, 'the posed skin fits between the panels')
    }
    stage.frame({ mesh })
    assert.ok(Math.abs(camera.position.distanceTo(target) * openingZoom3D - fits) < 1e-9, 'it opens two zoom steps nearer')
  }
})

test('following a block that has flown out of view turns the view onto it, from the same distance and angle', async() => {
  createPageElements()
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const mesh = new Mesh(new BoxGeometry(10, 2, 10))
  mesh.position.set(200, 40, -300)
  mesh.updateMatrixWorld()
  const camera = new PerspectiveCamera(75), target = new Vector3(0, 1, 0)
  camera.position.set(6, 4, 8)
  const offset = camera.position.clone().sub(target)
  const stage = { camera, controls: { target, update() {} }, children: [], meshOf: Stage3D.prototype.meshOf,
    track: Stage3D.prototype.track }
  Stage3D.prototype.follow.call(stage, { mesh })
  assert.deepEqual(target.toArray(), [200, 40, -300])
  assert.ok(camera.position.clone().sub(target).distanceTo(offset) < 1e-9)
  assert.equal(stage.followed.mesh, mesh)
})

test('following a falling paratrooper turns the view onto his canopy, not onto his landing parts hidden on the ground', async() => {
  createPageElements()
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const canopy = new Sprite(), landed = new Sprite()
  canopy.center.set(.5, 0)
  canopy.scale.set(4, 6, 1)
  canopy.position.set(1, 20, 0)
  landed.visible = false
  const mesh = new Group().add(canopy, landed)
  const camera = new PerspectiveCamera(75), target = new Vector3(0, 1, 0)
  camera.position.set(6, 4, 8)
  const stage = { camera, controls: { target, update() {} }, children: [{ body: 'jumper', mesh }], meshOf: Stage3D.prototype.meshOf,
    track: Stage3D.prototype.track }
  Stage3D.prototype.follow.call(stage, 'jumper')
  assert.deepEqual(target.toArray(), [1, 23, 0], 'the middle of the canopy drawn up from his feet')
})

test('the 3D catalog zooms closer than the old distance limits with the wheel and buttons', async t => {
  createPageElements()
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const canvas = document.createElement('canvas')
  const stage = {
    camera: new PerspectiveCamera(75, 1, .1),
    renderer: { domElement: canvas },
    scene: new Scene(),
    session: { scope: { add: callback => t.after(callback) } },
    addMesh(mesh) {
      this.scene.add(mesh)
    },
    enableTouchpadRotation: Stage3D.prototype.enableTouchpadRotation,
  }
  await Stage3D.prototype.init.call(stage)
  t.after(() => stage.controls.dispose())
  const distance = () => stage.camera.position.distanceTo(stage.controls.target)
  for (let i = 0; i < 90; i++)
    canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, cancelable: true }))
  assert.ok(distance() < 2)
  for (let i = 0; i < 14; i++) Stage3D.prototype.zoomBy.call(stage, 1.25)
  const close = distance()
  assert.ok(close > 0 && close < stage.camera.near * 2)
  Stage3D.prototype.zoomBy.call(stage, .8)
  assert.ok(distance() > close)
})

/** The camera of a stage that frames and follows `mesh` by the shared `frame`, as the catalogue shows it first. */
function framed(Stage3D, mesh, frame) {
  const target = new Vector3(), camera = new PerspectiveCamera(75, 16 / 9)
  const stage = Object.assign(Object.create(Stage3D.prototype), { camera, controls: { target, update() {
    camera.lookAt(target)
    camera.updateMatrixWorld()
  } }, frameSize: frame })
  stage.frame({ mesh })
  stage.follow({ mesh })
  return { camera }
}

test('people share one frame, so a shorter one shows shorter, whatever he carries', async() => {
  createPageElements()
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const person = (height, rifle) => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute([-.3, 0, 0, .3, 0, 0, 0, height, 0], 3))
    geometry.setAttribute('skinIndex', new Uint16BufferAttribute(new Uint16Array(12), 4))
    geometry.setAttribute('skinWeight', new Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4))
    const skin = new SkinnedMesh(geometry), head = new Bone()
    head.name = 'mixamorigHead'
    skin.add(head)
    skin.bind(new Skeleton([head]))
    const mesh = new Group().add(skin)
    if (rifle) mesh.add(new Mesh(new BoxGeometry(1.3, .1, .1)).translateX(.6).translateY(1.2))
    return { mesh, top: new Vector3(0, height, 0) }
  }
  const { default: scales } = await import('/catalog/scales.js')
  const view = ({ mesh, top }) => {
    const { camera } = framed(Stage3D, mesh, scales.frames3D.soldier)
    return { camera: camera.position.clone(), top: top.clone().project(camera).y }
  }
  const short = view(person(1.6)), tall = view(person(1.9)), armed = view(person(1.9, true))
  assert.ok(short.camera.distanceTo(tall.camera) < 1e-9 && tall.camera.distanceTo(armed.camera) < 1e-9)
  assert.ok(short.top < tall.top - .1, 'the shorter one\'s head stands lower')
})

test('the stage counts the triangles a block is drawn with: its visible meshes, each instance of a repeated one', async() => {
  createPageElements()
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const { InstancedMesh } = await import('three')
  const box = new BoxGeometry()
  const hidden = new Mesh(box)
  hidden.visible = false
  const source = new Mesh(box)
  source.material.visible = false
  source.add(new Mesh(box)) // an instanced wheel's attachment still draws, although its source material is hidden
  const mesh = new Group().add(new Mesh(box), new InstancedMesh(box, undefined, 3), hidden, source)
  const stage = { children: [], meshOf: Stage3D.prototype.meshOf }
  assert.equal(Stage3D.prototype.trianglesOf.call(stage, { mesh }), 12 * 5)
})

test('vehicles share one frame, so a smaller one shows smaller', async() => {
  createPageElements()
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const { default: scales } = await import('/catalog/scales.js')
  // hulls in metres, their front to -z as the pool's tanks: a light tank and a heavy one
  const tank = (length, width, height) => new Group().add(new Mesh(new BoxGeometry(width, height, length)).translateY(height / 2))
  const view = length => {
    const { camera } = framed(Stage3D, tank(length, length * .4, length * .35), scales.frames3D.machine)
    const front = new Vector3(0, 0, -length / 2).project(camera), back = new Vector3(0, 0, length / 2).project(camera)
    return { camera: camera.position.clone(), shown: front.distanceTo(back) }
  }
  const light = view(4.6), heavy = view(8.5)
  assert.ok(light.camera.distanceTo(heavy.camera) < 1e-6, 'both are seen from the same place')
  assert.ok(light.shown < heavy.shown * .7, 'the light tank shows shorter')
})
