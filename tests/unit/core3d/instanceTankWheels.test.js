import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BoxGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Object3D, Vector3 } from 'three'
import instanceTankWheels from '/core3d/actor/derived/instanceTankWheels.js'
import wheelMotion from '/core3d/actor/derived/wheelMotion.js'

test('shared wheel geometry draws together, retains independent tracked motion and restores source materials', () => {
  const root = new Group(), geometry = new BoxGeometry(), material = new MeshStandardMaterial()
  root.position.set(4, 2, -8)
  root.rotation.y = .7
  root.scale.setScalar(2)
  const sources = [], pivots = []
  for (const [i, trackSide] of ['left', 'right'].entries()) {
    const pivot = new Group()
    pivot.name = 'wheel-road-' + trackSide
    pivot.position.set(i * 2 - 1, 0, 0)
    pivot.userData = { trackSide, radius: .5, axle: [1, 0, 0] }
    const part = new Mesh(geometry, material), attachment = new Object3D()
    attachment.name = 'attached-detail'
    part.add(attachment)
    part.position.y = .1
    if (i) part.rotation.y = Math.PI
    part.scale.set(1, .8, .8)
    pivot.add(part)
    root.add(pivot)
    pivots.push(pivot)
    sources.push(part)
  }
  const pose = { x: 0, z: 0, yaw: 0 }
  const motion = wheelMotion(root, () => pose, { halfGauge: 1 })
  const drawing = instanceTankWheels(root)
  assert.equal(instanceTankWheels(root), null, 'composing another motion must not instance the sources twice')
  const batches = root.children.filter(part => part.isInstancedMesh)
  assert.equal(batches.length, 1)
  assert.equal(batches[0].count, 2)
  assert.equal(batches[0].geometry, geometry)
  assert.equal(batches[0].material, material)
  assert.ok(sources.every(part => part.visible && !part.material.visible && part.children[0].visible))
  assert.equal(material.visible, true)
  pose.yaw = .25
  motion.update()
  drawing.update()
  const directions = pivots.map(pivot => new Vector3(0, 1, 0).applyQuaternion(pivot.quaternion).z)
  assert.ok(directions[0] * directions[1] < 0, 'opposite sides turn independently in a pivot')
  sources.forEach((part, index) => {
    const matrix = new Matrix4()
    batches[0].getMatrixAt(index, matrix)
    const actual = new Vector3(.2, .1, .3).applyMatrix4(matrix).applyMatrix4(root.matrixWorld)
    const expected = new Vector3(.2, .1, .3).applyMatrix4(part.matrixWorld)
    assert.ok(actual.distanceTo(expected) < 1e-5, 'nested, mirrored and scaled wheel stays at its axle')
  })
  drawing.dispose()
  assert.ok(sources.every(part => part.material === material && !part.userData.instancedWheelSource))
  assert.equal(batches[0].parent, null)
  assert.equal(root.children.filter(part => part.isInstancedMesh).length, 0)
})

test('different wheel shapes and paints stay separate; ordinary car wheels and a lone wheel are left alone', () => {
  const root = new Group(), geometry = new BoxGeometry(), material = new MeshStandardMaterial()
  const add = (shape, look, tracked = true) => {
    const part = new Mesh(shape, look)
    part.name = 'wheel-road-left'
    if (tracked) part.userData.trackSide = 'left'
    root.add(part)
    return part
  }
  add(geometry, material)
  add(geometry, material)
  const otherShape = add(new BoxGeometry(2, 2, 2), material)
  const otherPaint = add(geometry, material.clone())
  const car = add(geometry, material, false)
  const drawing = instanceTankWheels(root)
  assert.equal(root.children.filter(part => part.isInstancedMesh).length, 1)
  assert.ok([otherShape, otherPaint, car].every(part => part.material.visible))
  drawing.dispose()
  const alone = new Group()
  assert.equal(instanceTankWheels(alone), null)
})

test('T-34 lowpoly stores only two shared wheel shapes while preserving fourteen independent rolling pivots', () => {
  const bytes = readFileSync(new URL('../../../assets/models/tank/t-34-lowpoly/detail.glb', import.meta.url))
  const gltf = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'))
  const wheels = gltf.nodes.filter(node => node.name?.startsWith('wheel-'))
  const shapes = new Set()
  assert.equal(wheels.length, 14)
  for (const wheel of wheels) {
    assert.ok(wheel.extras.moves && wheel.extras.radius > 0 && wheel.extras.axle.length === 3)
    assert.ok(['left', 'right'].includes(wheel.extras.trackSide))
    for (const child of wheel.children) shapes.add(gltf.nodes[child].mesh)
  }
  assert.equal(shapes.size, 2)
  assert.ok(!shapes.has(undefined))
  let triangles = 0
  const visit = index => {
    const node = gltf.nodes[index]
    if (node.mesh !== undefined) for (const part of gltf.meshes[node.mesh].primitives)
      triangles += gltf.accessors[part.indices ?? part.attributes.POSITION].count / 3
    node.children?.forEach(visit)
  }
  gltf.scenes[gltf.scene ?? 0].nodes.forEach(visit)
  assert.ok(triangles <= 930, 'sharing wheels must not add rendered triangles')
})
