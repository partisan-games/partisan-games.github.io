import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import optimizeFigure from '/core3d/assets/optimizeGeometry.js'

const triangles = geometry => {
  const result = []
  for (const group of geometry.groups) for (let i = group.start; i < group.start + group.count; i += 3) {
    const vertices = [0, 1, 2].map(n => geometry.index ? geometry.index.getX(i + n) : i + n)
    result.push([group.materialIndex, ...vertices.flatMap(vertex => Object.values(geometry.attributes).flatMap(
      ({ array, itemSize }) => [...array.subarray(vertex * itemSize, (vertex + 1) * itemSize)]))].join(':'))
  }
  return result.sort()
}

test('the actual low-poly soldier drops to 10 groups with identical triangles, skinning and source data', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const bytes = await readFile('assets/models/character/soldier/partisan-lowpoly/model.fbx')
  const source = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  const original = source.getObjectByName('Partisan').geometry
  const sourceGroups = structuredClone(original.groups)
  const figure = clone(source), meshes = []
  figure.traverse(part => {
    if (part.isSkinnedMesh) meshes.push(part)
  })
  const count = () => meshes.reduce((sum, mesh) => sum + mesh.geometry.groups.length, 0)
  const before = meshes.map(mesh => ({ geometry: mesh.geometry, faces: triangles(mesh.geometry), skeleton: mesh.skeleton }))
  assert.ok(count() > 10, 'the source still has repeated material runs to merge')
  const elbow = figure.getObjectByName('mixamorigLeftForeArm')
  elbow.rotateZ(.2)
  figure.updateMatrixWorld(true)
  meshes.forEach(mesh => mesh.skeleton.update())
  const corner = ({ geometry }, i) => geometry.index ? geometry.index.getX(i) : i
  const sample = () => meshes.flatMap(mesh => mesh.geometry.groups.flatMap(({ start }) => [0, 1, 2].map(i =>
    mesh.getVertexPosition(corner(mesh, start + i), new THREE.Vector3()).toArray().join())))
  const pose = sample()
  optimizeFigure(figure)
  assert.equal(count(), 10)
  const posed = new Set(pose)
  assert.ok(sample().every(point => posed.has(point)), 'a posed skeleton still deforms the same vertices')
  meshes.forEach((mesh, i) => {
    assert.equal(mesh.skeleton, before[i].skeleton)
    assert.deepEqual(triangles(mesh.geometry), before[i].faces, 'every triangle keeps its material and winding')
  })
  assert.deepEqual(original.groups, sourceGroups)
  assert.equal(original.index, null)
  const second = clone(source)
  optimizeFigure(second)
  assert.equal(second.getObjectByName('Partisan').geometry, figure.getObjectByName('Partisan').geometry,
    'instances share one optimized geometry instead of building copies for every soldier')
})

test('transparent material order and partial draw ranges are left unchanged', () => {
  for (const transparent of [true, false]) {
    const geometry = new THREE.BoxGeometry().toNonIndexed()
    const material = new THREE.MeshBasicMaterial({ transparent })
    const mesh = new THREE.Mesh(geometry, [material])
    if (!transparent) geometry.setDrawRange(0, 3)
    const groups = structuredClone(geometry.groups)
    optimizeFigure(mesh)
    assert.equal(mesh.geometry, geometry)
    assert.deepEqual(mesh.geometry.groups, groups)
  }
})

test('the pieces of a German figure that no look tells apart share a material and are drawn as one', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  for (const [file, draws] of [['nazi', 16], ['german-machine-gunner', 16], ['nazi-officer', 12], ['nazi-agent', 10]]) {
    const bytes = await readFile(`assets/models/character/soldier/${file}/model.fbx`)
    const figure = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
    const skin = figure.getObjectByProperty('isSkinnedMesh', true)
    const faces = triangles(skin.geometry)
    optimizeFigure(figure)
    // of 16 to 23 materials, as made; unmerged, each draw a material of its own
    assert.equal(skin.geometry.groups.length, draws, file)
    assert.deepEqual(triangles(skin.geometry), faces, `${file}: every triangle keeps its material`)
  }
})

test('a loaded vehicle draws each material of a part once, a figure keeps its runs for its dress', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { loadModel } = await import('/core3d/loaders.js')
  const runs = mesh => {
    let groups = 0, materials = 0
    mesh.traverse(part => {
      if (!part.isMesh) return
      groups += part.geometry.groups.length
      materials += new Set(part.geometry.groups.map(({ materialIndex }) => materialIndex)).size
    })
    return { groups, materials }
  }
  // as made, the GAZ-AAA has 95 runs of its materials
  const truck = runs(await loadModel({ file: 'vehicle/truck/GAZ-AAA.fbx' }))
  assert.equal(truck.groups, truck.materials)
  assert.ok(truck.groups < 30, `${truck.groups} draws`)
  const figure = runs(await loadModel({ file: 'soldier/cetnik/model.fbx', prefix: 'character/' }))
  assert.ok(figure.groups > figure.materials, 'a figure is regrouped once dressed')
})
