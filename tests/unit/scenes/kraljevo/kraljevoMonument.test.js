import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import { props } from '/catalog/stories/props3d.js'
import { kraljevo, layKraljevo, models } from '/scenes/kraljevo/kraljevo.js'
import { trees as fieldTrees } from '/scenes/kraljevo/layout.js'

test('Milutin stands on a solid base and the trees by the road use models with volume', async t => {
  const file = '/assets/models/building/monument/milutin.glb'
  const bytes = await readFile('.' + file)
  const gltf = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)))
  assert.ok(gltf.images.length > 0)
  assert.ok(gltf.images.every(image => typeof image.bufferView === 'number' && image.uri === undefined))
  const placeholder = () => new THREE.Mesh(new THREE.BoxGeometry())
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture()
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 16, height: 16 }))
    return {}
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async() => placeholder())
  t.mock.method(OBJLoader.prototype, 'loadAsync', async() => placeholder())
  t.mock.method(MTLLoader.prototype, 'loadAsync', async() => new MTLLoader().parse('', ''))
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    if (url !== file) return { scene: placeholder(), animations: [] }
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  await requestModels(models)
  const scene = new THREE.Scene(), bodies = new Map()
  const { pieces } = layKraljevo({ scene, add(mesh, mass) {
    bodies.set(mesh, mass)
    scene.add(mesh)
  } }, () => {})
  for (const piece of pieces) piece.build()

  const monument = scene.getObjectByName('Milutin')
  const bounds = new THREE.Box3().setFromObject(monument, true)
  const size = bounds.getSize(new THREE.Vector3())
  const center = bounds.getCenter(new THREE.Vector3())
  assert.deepEqual(monument.position.toArray(), [0, 0, kraljevo.square.z])
  assert.ok(Math.abs(bounds.min.y) < .001 && size.y > 14 && size.y < 16)
  assert.ok(Math.abs(center.x) < .001 && Math.abs(center.z - kraljevo.square.z) < .001)
  const base = [...bodies.keys()].find(mesh => mesh.position.z === kraljevo.square.z && !mesh.visible)
  assert.equal(bodies.get(base), 0)
  assert.ok(Math.abs(base.geometry.parameters.width - size.x) < .001)
  assert.ok(Math.abs(base.geometry.parameters.depth - size.z) < .001)

  const entry = props.find(({ id }) => id === 'kraljevo-milutin')
  const catalogObjects = []
  const preview = await entry.create({ add: block => catalogObjects.push(block) })
  assert.equal(catalogObjects[0], preview)
  assert.notEqual(preview.mesh, monument)

  // The trees strewn over the fields, off the road, each stand on a solid unseen trunk.
  const trunks = [...bodies.keys()].filter(mesh => !mesh.visible && mesh.geometry?.parameters?.height === 4)
  const trees = trunks.map(trunk => scene.children.find(child => child.visible && child.position.x === trunk.position.x
    && child.position.z === trunk.position.z))
  assert.equal(trees.length, fieldTrees.length)
  assert.ok(trunks.every(trunk => bodies.get(trunk) === 0 && Math.abs(trunk.position.x) >= kraljevo.fields.aside))
  assert.ok(trunks.some(({ position }) => Math.abs(position.x) > 30), 'some far out in the fields')
  assert.ok(trees.every(Boolean), 'each trunk under its tree')
  const flatTreeModels = new Set(['nature/trees/broadleaf/model.glb', 'nature/trees/young-broadleaf/model.glb'])
  const fieldPieces = fieldTrees.map(({ x, z }) => pieces.find(({ at }) => at.x === x && at.z === z))
  assert.ok(fieldPieces.every(({ at, models: [model] }) => Math.abs(at.x) > 15 || !flatTreeModels.has(model.file)),
    'no flat crown within 15 m of the road centre')
  assert.ok(fieldPieces.some(({ models: [model] }) => flatTreeModels.has(model.file)), 'the distant fields still use flat trees')
  // the bags of the trench and of the machine-gun nests, beside the road too, give way to the tank
  const bagWalls = [...bodies.keys()].filter(mesh => mesh.name === 'SandbagWall')
  assert.ok(bagWalls.length > 10, `${bagWalls.length} walls of bags`)
  assert.ok(bagWalls.every(mesh => bodies.get(mesh) > 0), 'each a loose body the tank pushes')
})
