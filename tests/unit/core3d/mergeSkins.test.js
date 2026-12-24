import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { readFile } from 'node:fs/promises'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { createPageElements } from '../helpers/dom.js'

createPageElements()
const { default: mergeSkins } = await import('/core3d/geometry/mergeSkins.js')
const { default: weld } = await import('/core3d/geometry/weld.js')
const { workerSlots } = await import('/core3d/actor/derived/ww2/ResistanceFighter.js')

const skinsOf = model => model.getObjectsByProperty('isSkinnedMesh', true)

/** The corners of all the triangles of `model` as posed now, in the world, in one order whatever parts they are in. */
function cornersOf(model) {
  model.updateMatrixWorld(true)
  const corners = [], point = new THREE.Vector3()
  for (const skin of skinsOf(model)) {
    const { index, attributes: { position, uv } } = skin.geometry
    for (let i = 0; i < (index ?? position).count; i++) {
      const vertex = index ? index.getX(i) : i
      skin.getVertexPosition(vertex, point).applyMatrix4(skin.matrixWorld)
      corners.push([...point.toArray().map(value => Math.round(value * 100) / 100 + 0), uv.getX(vertex), uv.getY(vertex)].join(' '))
    }
  }
  return corners.sort()
}

test('the worker\'s alike straps and pouches are one part, in every pose where they were, the parts his looks dress apart', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const bytes = await readFile('assets/models/character/soldier/resistance-fighter/model.fbx')
  const source = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  const merged = mergeSkins(clone(source)), figure = clone(merged)
  assert.equal(skinsOf(source).length, 18)
  assert.ok(skinsOf(figure).length <= 10, `${skinsOf(figure).length} parts`)
  for (const slot of Object.values(workerSlots))
    assert.equal(skinsOf(figure).filter(({ material }) => material.name === slot).length, 1, slot)
  for (const model of [source, figure])
    for (const [name, turn] of [['mixamorigSpine', .4], ['mixamorigLeftForeArm', -.9], ['mixamorigRightUpLeg', .7]])
      model.getObjectByName(name).rotateX(turn)
  assert.deepEqual(cornersOf(figure), cornersOf(source))
})

test('welding joins only the vertices equal in everything, and every triangle keeps its corners and its material', () => {
  const geometry = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2).toNonIndexed()
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(geometry.attributes.position.count * 4), 4))
  const welded = weld(geometry)
  // each of the six sides keeps its nine vertices: their normals differ
  assert.equal(welded.attributes.position.count, 54)
  assert.deepEqual(welded.groups, geometry.groups)
  const again = welded.toNonIndexed()
  for (const [name, { array }] of Object.entries(geometry.attributes)) assert.deepEqual(again.attributes[name].array, array, name)
  assert.equal(weld(welded), null, 'nothing more to join')
})
