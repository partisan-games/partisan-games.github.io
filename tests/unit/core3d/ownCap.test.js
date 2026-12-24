import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import { takeOffAccessory, wearAccessory } from '/core3d/actor/characters/accessories.js'
import takeOff from '/core3d/actor/characters/takeOff.js'
import { capModel, tuneWornCap, wornCapName } from '/core3d/actor/derived/ww2/PartisanCap.js'
import * as worker from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { marshalCap, marshalLowpolyModel } from '/core3d/actor/derived/ww2/Tito.js'
import { titoCap, workerCap } from '/catalog/ownCap.js'
import { boneFrame } from '/core3d/actor/derived/ww2/wornGear.js'
import { glbFilesFromDisk } from '../helpers/glbFiles.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

async function figureOf(t, model) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 4, height: 4 })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  glbFilesFromDisk(t)
  await requestModels([model, capModel])
  const figure = clone(loadedModel(model))
  figure.updateMatrixWorld(true)
  return figure
}

const triangles = figure => {
  let count = 0
  figure.traverse(part => {
    if (part.isSkinnedMesh) count += (part.geometry.index ?? part.geometry.getAttribute('position')).count / 3
  })
  return count
}

/** The box of the triangles `figure`'s skins draw, as its bones hold them. */
function drawn(figure) {
  const box = new THREE.Box3(), point = new THREE.Vector3()
  figure.traverse(part => {
    if (!part.isSkinnedMesh) return
    const { index, attributes: { position } } = part.geometry
    for (let i = 0; i < (index ?? position).count; i++) {
      part.applyBoneTransform(index ? index.getX(i) : i, point.fromBufferAttribute(position, index ? index.getX(i) : i))
      box.expandByPoint(point.applyMatrix4(part.matrixWorld))
    }
  })
  return box
}

test('the worker\'s modelled cap comes off his figure onto his head, to take off, put back and move', async t => {
  const cap = workerCap
  const figure = await figureOf(t, worker.description.model)
  const before = triangles(figure), whole = drawn(figure)
  const [worn] = wearAccessory(figure, cap)
  assert.equal(worn.name, wornCapName)
  assert.equal(worn.parent.name, 'mixamorigHead')
  const capTriangles = worn.geometry.getAttribute('position').count / 3
  assert.ok(capTriangles > 20, `${capTriangles} triangles`)
  assert.equal(triangles(figure), before - capTriangles, 'no longer drawn on the figure too')
  const box = () => new THREE.Box3().setFromObject(worn)
  const head = worn.parent.getWorldPosition(new THREE.Vector3())
  assert.ok(box().getCenter(new THREE.Vector3()).y > head.y, 'above his head bone')
  const together = drawn(figure).union(box())
  assert.ok(together.min.distanceTo(whole.min) + together.max.distanceTo(whole.max) < 1e-3, 'where it was modelled')

  takeOffAccessory(figure, 'kapa')
  assert.equal(worn.parent, null)
  assert.equal(wearAccessory(figure, cap)[0], worn, 'the same cap put back')
  const low = box().min.y
  tuneWornCap(worn, { up: .05 })
  assert.ok(Math.abs(box().min.y - low - .05) < 1e-3, 'moved 5 cm up')
})

test('Tito\'s commander\'s cap is an accessory only in clothes without his modelled marshal\'s cap', async t => {
  const figure = await figureOf(t, marshalLowpolyModel)
  assert.equal(titoCap.fits(figure), false, 'his marshal\'s cap is of his model')
  takeOff(figure, marshalCap)
  assert.equal(titoCap.fits(figure), true)
  const [worn] = wearAccessory(figure, titoCap)
  assert.equal(worn.name, wornCapName)
})

test('no hair of a figure comes out through the partisan cap it wears, wherever the cap is moved', async t => {
  const figure = await figureOf(t, marshalLowpolyModel)
  takeOff(figure, marshalCap)
  const [cap] = wearAccessory(figure, titoCap)
  const skin = figure.getObjectByProperty('isSkinnedMesh', true)
  const corners = skin.geometry.getAttribute('position').count
  optimizeGeometry(figure)
  assert.ok(skin.geometry.getAttribute('position').count < corners, 'the catalogue welds the dressed skin')
  for (const shift of [{}, { up: -.02 }, { size: .9 }]) {
    tuneWornCap(cap, shift)
    figure.updateMatrixWorld(true)
    // seen from the middle of its rim, in the frame of the head that wears it
    const frame = boneFrame(cap.parent), toFrame = frame.clone().invert()
    const toHead = toFrame.clone().multiply(cap.matrixWorld)
    const cloth = cap.geometry.getAttribute('position')
    const outline = new THREE.Box3().setFromPoints(Array.from({ length: cloth.count },
      (_, i) => new THREE.Vector3().fromBufferAttribute(cloth, i).applyMatrix4(toHead)))
    const middle = outline.getCenter(new THREE.Vector3()).setY(outline.min.y).applyMatrix4(frame)
    const box = new THREE.Box3().setFromObject(cap)
    const ray = new THREE.Raycaster(), way = new THREE.Vector3(), point = new THREE.Vector3()
    let through = 0
    for (const skin of figure.getObjectsByProperty('isSkinnedMesh', true)) {
      const position = skin.geometry.getAttribute('position')
      for (let i = 0; i < position.count; i++) {
        skin.applyBoneTransform(i, point.fromBufferAttribute(position, i)).applyMatrix4(skin.matrixWorld)
        if (!box.containsPoint(point)) continue
        const distance = way.subVectors(point, middle).length()
        ray.set(middle, way.normalize())
        ray.far = distance
        // hair comes out under its rim, which slopes round the head; above it, nothing shows through more than a trace
        if (point.clone().applyMatrix4(toFrame).y < outline.min.y + .015) continue
        const [hit] = ray.intersectObject(cap, false)
        if (hit && distance - hit.distance > .002) through++
      }
    }
    assert.equal(through, 0, JSON.stringify(shift))
  }
})

test('the partisan cap comes from its own small file, so a game wearing it never downloads all of Koča', async() => {
  const { models } = await import('/core3d/actor/derived/ww2/PartisanCap.js')
  assert.deepEqual(models.map(model => model.file), ['character/soldier/partisan-cap/model.glb'])
})

test('Koča\'s pistol holster comes from its own small file, so a figure wearing it never downloads all of him', async() => {
  const { models } = await import('/core3d/actor/derived/ww2/PistolHolster.js')
  assert.deepEqual(models.map(model => model.file), ['character/soldier/pistol-holster/model.glb'])
})
